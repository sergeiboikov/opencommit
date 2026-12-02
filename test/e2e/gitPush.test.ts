import 'cli-testing-library/extend-expect';
import {
  assertHeadCommit,
  getCurrentBranchName,
  getMockOpenAiEnv,
  prepareEnvironment,
  prepareRepo,
  remoteBranchExists,
  runCli,
  startMockOpenAiServer,
  waitForExit
} from './utils';

describe('cli flow does not push after commit', () => {
  it('keeps the commit local without prompting to push', async () => {
    const { gitDir, remoteDir, cleanup } = await prepareEnvironment({
      remotes: 1
    });
    const server = await startMockOpenAiServer(
      'feat(push): keep commits local without a push prompt'
    );

    try {
      await prepareRepo(
        gitDir,
        {
          'index.ts': 'console.log("Hello World");\n'
        },
        { stage: true }
      );

      const oco = await runCli(['--yes'], {
        cwd: gitDir,
        env: getMockOpenAiEnv(server.baseUrl)
      });

      expect(await waitForExit(oco)).toBe(0);
      expect(oco.getStdallStr()).not.toContain('Do you want to run `git push`?');
      expect(oco.getStdallStr()).not.toContain('Choose a remote to push to');
      await assertHeadCommit(
        gitDir,
        'feat(push): keep commits local without a push prompt'
      );
      expect(
        await remoteBranchExists(remoteDir!, await getCurrentBranchName(gitDir))
      ).toBe(false);
    } finally {
      await server.cleanup();
      await cleanup();
    }
  });

  it('rejects OCO_GITPUSH as an unsupported config key', async () => {
    const { gitDir, cleanup } = await prepareEnvironment({ remotes: 0 });

    try {
      const oco = await runCli(['config', 'set', 'OCO_GITPUSH=false'], {
        cwd: gitDir
      });

      expect(
        await oco.findByText('Unsupported config key: OCO_GITPUSH')
      ).toBeInTheConsole();
      expect(await waitForExit(oco)).toBe(1);
    } finally {
      await cleanup();
    }
  });
});
