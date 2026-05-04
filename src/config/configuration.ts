export default () => ({
  app: {
    port: parseInt(process.env.APP_PORT, 10) || 3000,
  },
  docker: {
    socket: process.env.DOCKER_SOCKET || '/var/run/docker.sock',
    watchedContainers: (process.env.DOCKER_WATCHED_CONTAINERS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    pollIntervalMs: parseInt(process.env.DOCKER_POLL_INTERVAL_MS, 10) || 30000,
  },
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM,
    to: process.env.ALERT_EMAIL_TO,
  },
  jira: {
    baseUrl: process.env.JIRA_BASE_URL,
    user: process.env.JIRA_USER,
    apiToken: process.env.JIRA_API_TOKEN,
    projectKey: process.env.JIRA_PROJECT_KEY || 'OPS',
  },
  errorDedup: {
    ttlMs: parseInt(process.env.ERROR_DEDUP_TTL_MS, 10) || 3_600_000,
  },
});
