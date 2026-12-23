# FPS27 test checklist

Configure a Google Web OAuth client for https://test.footballplayersimulator.com using the JavaScript origin and popup flow. Set GOOGLE_CLIENT_ID in the test environment or use the public ID in server/client.js. Never commit a client secret. Without configuration the sign-in gate stays closed.

1. Open a private window, pass any Cloudflare Access prompt and check that play requires Google. Apple should show Coming soon. Cancel sign-in, then retry with an authorised test user.
2. Start a career. Random name should change both the name and nationality. Edit each manually and finish setup.
3. Play a match. Check Inbox beside Recent results, open a match report and verify that only that message becomes read. Mark it unread and reload. Check the unread filter. Mark all as read and verify outstanding decisions remain.
4. Save a cloud backup manually. Sign out and check that another Google account cannot see the first player's slots. Return to the original account and load the backup in another browser.
5. On a device you own, check the optional import of older device saves. For older cloud saves use the legacy import option on an empty account.

Local checks use simulated identity credentials. Real Google popup and deployed browser checks require a configured test origin.
