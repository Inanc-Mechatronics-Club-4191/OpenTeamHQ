# OpenTeamHQ team number registration

This is the receiver for the optional setup report described in [Data privacy](../PRIVACY.md) and the [User agreement](../USER_AGREEMENT.md). Team setup remains usable offline. No registration is needed to open a workspace.

## What happens

1. Windows Setup hands the number and choice to the app through a one-use, per-user file. The command-line installer and the desktop app also support team creation. Each checks for a previous choice. Opening an existing team, using a demo, canceling and choosing No generate no registration traffic.
2. A client with permission to list the team checks `HEAD /v1/adopters` for HTTP 204 and the version header. It sends a single JSON field to the same HTTPS endpoint. The request body has the form `{"team_number":1234}`. It sends no credentials. There are no redirects or automatic client retries. A locally stored receipt prevents duplicate registrations after a restart.
3. The service checks the number against the public FRC directory. A dedicated writer fetches GitHub main, respects previous removals and publishes only the sorted setup list in `community/adopters.json` and its section in `ADOPTERS.md` in one fast-forward commit. It never checks out code. A repeated number returns success without a new commit.
4. A full public team profile supersedes a number-only report. The GitHub [removal process](../PRIVACY.md#6-opt-out-or-remove-your-team-anytime) removes the active listing. Prior public commits may remain visible. A new install alone cannot recreate a removed entry.

Anyone can submit a valid team number. Neither the public directory nor the service establishes that a reporter belongs to the team. Keep this list separate from verified participation, adoption and Impact statistics. The service enforces a global request budget and never stores client IP addresses, device IDs, headers or request logs. Hosts, reverse proxies and GitHub have their own handling of network metadata.

## Checks without a live repository

Run `npm test` in the project root with Node 24. The registry tests use synthetic local repositories and run the existing GitHub profile and removal logic against fixtures. To exercise both container accounts with no outside network access, run these commands from the project root in PowerShell.

```powershell
docker build --tag openteamhq-registry-check:0.2.0 registry
Get-Content -Raw registry/container-smoke.mjs | docker run --rm --network none --interactive openteamhq-registry-check:0.2.0 node --input-type=module
```

## Operation by authorized maintainers

Use an independent project with Dockerfile build context `registry/`. The deployed service listens on internal port 8080. Route only HTTPS traffic to the dedicated hostname in `client.mjs`. Disable automatic deployments and request logging. Retain the standard TLS and host protections. No public Git credentials or client-supplied Git configuration are supported.

Mount the single-repository GitHub write deploy key read-only at `/run/openteamhq/github-key`, readable by UID 10001 only. Generate and store it on the host. Never include a private key in a build, repo, installer, log or environment variable. GitHub's public host key is pinned in `github_known_hosts`. Check any future rotation against [GitHub's published fingerprints](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints).

The container starts with privileges to create the two process identities. The HTTP listener runs as UID 10002. The writer drops to UID 10001 before invoking Git and accepts only numeric messages. The repository key has write access across the one repository, so code changes and deployment must remain under maintainer control. The bare working copy is disposable.

Check `GET /health` for HTTP 200, then `HEAD /v1/adopters` for HTTP 204 and `X-OpenTeamHQ-Registry: 1`. An invalid test body such as `{"team_number":0}` must return 400 without a commit. Never test a release using an unrelated team's identity. Valid first reports return 201, a duplicate returns 200, a prior removal returns 409, and a directory miss returns 422. If a write cannot be confirmed, inspect GitHub before trying again.

To suspend the service, remove its route or stop the container and revoke its deploy key. Retire the dedicated DNS record if no longer in use. Clients keep working locally when the service is offline. Preserve existing listings and removal requests when rolling back service code.
