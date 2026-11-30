import { getGlobalConfig, setGlobalConfig } from '../commands/config';

export default function () {
  const obsoleteKeys = ['OCO_GITPUSH'];

  const globalConfig = getGlobalConfig();

  const configToOverride = { ...globalConfig };

  for (const key of obsoleteKeys) delete configToOverride[key];

  setGlobalConfig(configToOverride);
}
