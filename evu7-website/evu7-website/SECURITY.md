# Security

This is a static website. A visitor's browser must be able to download the JavaScript,
CSS, images, and other public assets, so client-side code cannot be truly secret or
encrypted. Any key embedded in the browser is publicly accessible.

## Secret handling

Do not put credentials, API keys, private tokens, or passwords in this repository.
GitHub Actions secrets should be used for build-time secrets.

For an encrypted repository file:

1. Encrypt it locally with GPG and a strong passphrase:
   `gpg --symmetric --cipher-algo AES256 --output config/secrets.json.gpg config/secrets.json`
2. Delete the plaintext file.
3. Commit only `config/secrets.json.gpg`.
4. Store the passphrase in a GitHub Actions secret named `SITE_DEPLOY_PASSPHRASE`.
5. The deployment workflow decrypts build-time files and excludes plaintext from the
   published artifact.

The published static site still cannot contain protected secrets. If a feature requires
private credentials, it needs a controlled backend with authentication.

## Reporting

Do not publish credentials or exploit details in public issues. Report vulnerabilities
privately to the repository owner.
