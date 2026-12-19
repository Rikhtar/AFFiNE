export const DEFAULT_SELF_HOSTED_SERVER_NAME = 'Board';

/**
 * [custom] Board branding: the (upstream) server calls itself
 * "AFFiNE Self-hosted" when no name is set — show "Board" instead.
 */
export function brandServerName(name?: string | null): string {
  if (!name || name === 'AFFiNE Self-hosted' || name === 'Board Self-hosted') {
    return DEFAULT_SELF_HOSTED_SERVER_NAME;
  }
  return name;
}

export function getSelfHostedServerName(serverName?: string | null) {
  return serverName && serverName !== DEFAULT_SELF_HOSTED_SERVER_NAME
    ? `${DEFAULT_SELF_HOSTED_SERVER_NAME} (${serverName})`
    : DEFAULT_SELF_HOSTED_SERVER_NAME;
}
