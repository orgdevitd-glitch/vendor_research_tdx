import * as argon2 from 'argon2';

async function main() {
  const code = process.argv[2];
  if (!code) {
    console.error('Usage: npm run auth:hash -- <access-code>');
    console.error('Example: npm run auth:hash -- your-secret-code');
    process.exit(1);
  }

  const hash = await argon2.hash(code, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });

  console.log('\nAPP_ACCESS_CODE_HASH=');
  console.log(hash);
  console.log('\nAdd the hash above to your .env file. Never commit the plaintext code.\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
