import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { NodeSSH } from 'node-ssh';

const mode = process.argv[2];
if (!['test', 'prod'].includes(mode)) {
  console.error('用法: pnpm deploy:test 或 pnpm deploy:prod');
  process.exit(1);
}

const fileEnv = existsSync('.env.deploy')
  ? Object.fromEntries(
      readFileSync('.env.deploy', 'utf8')
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('#') && line.includes('='))
        .map(line => {
          const index = line.indexOf('=');
          return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
        }),
    )
  : {};
const env = { ...fileEnv, ...process.env };
const required = (name, fallback = '') => {
  const value = env[name] || fallback;
  if (!value) throw new Error(`缺少环境变量 ${name}`);
  return value;
};

const host = required('DEPLOY_SSH_HOST');
const port = Number(required('DEPLOY_SSH_PORT', '22'));
const username = required('DEPLOY_SSH_USER');
const password = env.DEPLOY_SSH_PASSWORD || '';
const privateKey = env.DEPLOY_SSH_KEY || '';
const site = required(`DEPLOY_${mode.toUpperCase()}_SITE`);
const backupDir = required(`DEPLOY_${mode.toUpperCase()}_BACKUP`);
const buildCommand = mode === 'test' ? 'pnpm build:pre' : 'pnpm build:prod';
const dist = resolve('dist');
const stamp = new Date()
  .toISOString()
  .replace(/[-:]/g, '')
  .replace(/\.\d{3}Z$/, 'Z');
const staging = `/tmp/dist-${mode}-${stamp}`;
const localArchive = `/tmp/dist-${mode}-${stamp}.tar.gz`;
const remoteArchive = `${staging}.tar.gz`;
const backup = `${backupDir}/dist-${mode}-${stamp}.tar.gz`;

const shellQuote = value => `'${value.replaceAll("'", "'\\''")}'`;
const formatBytes = bytes => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const formatDuration = milliseconds => {
  const seconds = Math.round(milliseconds / 1000);
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};

const runRemote = async (ssh, command, label) => {
  const startedAt = Date.now();
  console.log(`(${mode}) ${label}...`);
  const result = await ssh.execCommand(command);
  if (result.code !== null && result.code !== 0) {
    throw new Error(`${label}失败 (exit ${result.code}): ${result.stderr || result.stdout}`);
  }
  console.log(`(${mode}) ${label}完成 (${formatDuration(Date.now() - startedAt)})`);
  return result.stdout.trim();
};

const uploadWithProgress = async (ssh, localFile, remoteFile) => {
  const total = statSync(localFile).size;
  const startedAt = Date.now();
  const sftp = await ssh.requestSFTP();
  await new Promise((resolvePromise, reject) => {
    sftp.fastPut(
      localFile,
      remoteFile,
      {
        concurrency: 1,
        chunkSize: 128 * 1024,
        step: transferred => {
          const percent = Math.min(100, Math.floor((transferred / total) * 100));
          if (percent % 10 === 0) console.log(`(${mode}) 上传进度: ${percent}%`);
        },
      },
      error => (error ? reject(error) : resolvePromise()),
    );
  });
  console.log(`(${mode}) 上传完成 (${formatDuration(Date.now() - startedAt)})`);
};

const ssh = new NodeSSH();
let connected = false;
const deployStartedAt = Date.now();
try {
  console.log(`(${mode}) 阶段 1/6：构建: ${buildCommand}`);
  execFileSync('pnpm', buildCommand.split(' ').slice(1), { stdio: 'inherit' });
  if (!existsSync(`${dist}/index.html`)) throw new Error('dist/index.html 不存在');

  console.log(`(${mode}) 阶段 2/6：压缩发布包...`);
  execFileSync('tar', ['-czf', localArchive, '-C', dist, '.']);
  console.log(`(${mode}) 压缩完成: ${formatBytes(statSync(localArchive).size)}`);

  const connection = { host, port, username, readyTimeout: 20000 };
  if (privateKey) {
    // 支持填私钥文件路径，或直接填私钥正文
    connection.privateKey = existsSync(privateKey)
      ? readFileSync(privateKey, 'utf8')
      : privateKey;
  } else if (password) {
    connection.password = password;
  } else {
    throw new Error('请设置 DEPLOY_SSH_KEY 或 DEPLOY_SSH_PASSWORD');
  }

  console.log(`(${mode}) 阶段 3/6：SSH 连接: ${username}@${host}:${port}`);
  await ssh.connect(connection);
  connected = true;

  await runRemote(
    ssh,
    `set -eu; mkdir -p ${shellQuote(backupDir)} ${shellQuote(site)}; tar -czf ${shellQuote(backup)} -C ${shellQuote(site)} .`,
    '备份当前版本',
  );
  await runRemote(
    ssh,
    `set -eu; rm -rf ${shellQuote(staging)}; mkdir -p ${shellQuote(staging)}`,
    '创建临时目录',
  );
  console.log(`(${mode}) 阶段 4/6：上传发布包`);
  await uploadWithProgress(ssh, localArchive, remoteArchive);
  await runRemote(
    ssh,
    `set -eu; tar -xzf ${shellQuote(remoteArchive)} -C ${shellQuote(staging)}; rm -f ${shellQuote(remoteArchive)}; test -s ${shellQuote(`${staging}/index.html`)}`,
    '校验发布包',
  );

  console.log(`(${mode}) 阶段 5/6：替换站点文件`);
  await runRemote(
    ssh,
    `set -eu
site=${shellQuote(site)}
staging=${shellQuote(staging)}
find "$site" -mindepth 1 -maxdepth 1 ! -name .well-known ! -name .user.ini ! -name nft -exec rm -rf -- {} +
cp -a "$staging"/. "$site"/
rm -rf "$staging"
test -s "$site/index.html"`,
    '发布文件',
  );
  console.log(`(${mode}) 阶段 6/6：部署完成，备份已保存到 ${backup}`);
  console.log(`(${mode}) 部署总耗时: ${formatDuration(Date.now() - deployStartedAt)}`);
} catch (error) {
  if (connected)
    await ssh
      .execCommand(`rm -rf ${shellQuote(staging)} ${shellQuote(remoteArchive)}`)
      .catch(() => {});
  console.error(`部署失败 (${formatDuration(Date.now() - deployStartedAt)}): ${error.message}`);
  process.exitCode = 1;
} finally {
  if (existsSync(localArchive)) unlinkSync(localArchive);
  ssh.dispose();
}
