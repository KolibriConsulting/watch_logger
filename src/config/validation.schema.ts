import * as Joi from 'joi';

export const validationSchema = Joi.object({
  APP_PORT: Joi.number().default(3000),

  DOCKER_SOCKET: Joi.string().default('/var/run/docker.sock'),
  DOCKER_WATCHED_CONTAINERS: Joi.string().required(),
  DOCKER_POLL_INTERVAL_MS: Joi.number().default(30000),

  SMTP_HOST: Joi.string().required(),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().required(),
  SMTP_PASS: Joi.string().required(),
  SMTP_FROM: Joi.string().email().required(),
  ALERT_EMAIL_TO: Joi.string().email().required(),

  JIRA_BASE_URL: Joi.string().uri().required(),
  JIRA_USER: Joi.string().required(),
  JIRA_API_TOKEN: Joi.string().required(),
  JIRA_PROJECT_KEY: Joi.string().default('OPS'),

  ERROR_DEDUP_TTL_MS: Joi.number().default(3_600_000),
});
