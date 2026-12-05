<!--META {"title":"[December 7, 2026] Privacy Policy — gemini2k Tools","desc":"Privacy Policy of gemini2k Tools (gemini2k.co.kr). Your input is never sent to our server; cookies may be used for visit analytics and advertising."}-->
<h1>Privacy Policy</h1>
    <p class="archived" role="note">This is a <strong>previous version</strong> (in effect: December 7, 2026 – December 11, 2026). See the <a href="privacy.html">current Privacy Policy</a> for the version now in force.</p>
    <p class="lead">gemini2k Tools (<strong>gemini2k.co.kr</strong>, “this site”) values your privacy and explains below how personal information is handled.</p>
    <p class="upd">Effective date: December 7, 2026 (web GIS integration added; announced November 30, 2026; previous version: November 30, 2026) · This English version is a translation for convenience; if it differs from the Korean original, the Korean version prevails.</p>

    <h2>1. Core principle — tools process data only in your browser</h2>
    <p>All tools on this site (character counting, unit and coordinate conversion, image and PDF processing, de-identification, etc.) run only inside your browser. Text, files, coordinates and other data you enter or upload are not sent to or stored on this site’s server, and results remain only on your device. The only exception is when a signed-in member clicks “☁ Save work”: even then, only the input fields of that tool are stored in the member’s own account, and files themselves are never stored (see Section 3). Tools that handle personal data, locations or secrets do not offer work saving.</p>

    <h2>2. Information we collect</h2>
    <p>The tools on this site can be used without signing up, in which case we do not collect information that directly identifies you, such as your name or contact details. However, the following information may be collected and used automatically to operate and improve the service and to display ads.</p>
    <ul>
      <li>Statistics such as visit history, page views, device and browser type, and approximate region (Google Analytics)</li>
      <li>Advertising identifiers via cookies and similar technologies (advertising partners such as Google AdSense)</li>
    </ul>

    <h2>3. Membership service (optional)</h2>
    <p>Users who want member-only features such as saving and syncing their work can sign up easily with a Google, Kakao or Naver account. Signing up is optional; all public tools remain fully available without an account.</p>
    <table class="ptable">
      <tr><th>Item</th><th>Details</th></tr>
      <tr><td>Data collected</td><td>(Required) The member identifier provided by the login provider — the original value is not stored; only an encrypted hash (HMAC-SHA256) is kept; the nickname you set on this site; sign-up and last login date/time; date/time and version of consent to the terms; confirmation that you are 14 or older<br/>(Optional) Kakao/Naver nickname (if you consent; used only to suggest a default nickname)<br/>(When used) Work data you save yourself</td></tr>
      <tr><td>Data not collected</td><td>Email address, real name, phone number, date of birth, gender, profile photo</td></tr>
      <tr><td>Purposes of use</td><td>Identifying members and keeping you signed in, saving work and syncing across devices, providing member-only features, preventing abuse</td></tr>
      <tr><td>Retention period</td><td>Destroyed immediately upon withdrawal. Accounts with no login for 2 years or more are destroyed automatically. Login session data is kept for up to 30 days, and temporary data during sign-up/login is deleted after 10 minutes</td></tr>
    </table>
    <p>Member information is not used for any other purpose and is not combined with advertising identifiers.</p>

    <p><strong>Web GIS integration (optional)</strong> — Only if you log in to the web GIS (gis.gemini2k.co.kr) with the same account, the information below is stored in the web GIS. If you use it without logging in, no personal data is stored there, and the map and analysis features are the same either way.</p>
    <table class="ptable">
      <tr><th>Item</th><th>Details</th></tr>
      <tr><td>Data stored</td><td>Internal member ID (a random value — nickname and login-provider information are not stored), map bookmarks you save (name, map center coordinates, zoom level, IDs of layers turned on; up to 30), and layer display settings (visibility, opacity, rendering mode, style; within 16 KB)</td></tr>
      <tr><td>Purpose</td><td>Saving and loading your personal bookmarks and display settings in the web GIS</td></tr>
      <tr><td>Retention</td><td>Deleted immediately when you choose “Delete my data saved in this GIS” in the web GIS account menu. If you withdraw from your account, deletion is also requested from the web GIS and completed within one day of withdrawal (retried daily if the web GIS server is unavailable)</td></tr>
    </table>

    <h2>4. Consignment of processing and cross-border transfer of member information</h2>
    <p>Member information is stored and processed on the cloud infrastructure of the company below (method of transfer: transmitted over the network when you sign up for and use the membership service).</p>
    <ul>
      <li>Recipient: Cloudflare, Inc. (United States) — operation of Workers and the D1 database</li>
      <li>Destination countries: data centers outside Korea operated by Cloudflare</li>
      <li>Items, purpose and retention period: all member information listed in Section 3 / providing the membership service / same as the retention period in Section 3</li>
      <li>If you do not want this transfer, you may choose not to sign up or may withdraw; even then, you can continue to use the public tools.</li>
    </ul>
    <p>During social login, you go through the consent screen of Google, Kakao or Naver yourself, and each provider’s privacy policy also applies.</p>

    <p>If you use the web GIS integration (see the web GIS item in Section 3), the data is additionally stored and processed on the infrastructure of the following providers (method: transmitted over the network when you save in the web GIS; retention: same as Section 3).</p>
    <ul>
      <li>Supabase, Inc. (United States) — database operation (storage location: Seoul region, Republic of Korea)</li>
      <li>Render Services, Inc. (United States) — web GIS server operation (processing location: Singapore)</li>
      <li>Vercel Inc. (United States) — page delivery and request relay (processing location: Seoul region, Republic of Korea)</li>
    </ul>

    <h2>5. Members’ rights and how to exercise them</h2>
    <ul>
      <li><strong>Access and download:</strong> In “My Account,” you can download your information and saved data as a JSON file.</li>
      <li><strong>Correction:</strong> You can change your nickname in “My Account.”</li>
      <li><strong>Deletion and withdrawal:</strong> You can withdraw at any time in “My Account,” and your account, linked login information and saved data are deleted immediately.</li>
      <li><strong>Unlinking:</strong> You can also disconnect this site in the settings of each login provider.</li>
      <li><strong>Deleting web GIS data:</strong> You can delete your bookmarks and display settings immediately with “Delete my data saved in this GIS” in the web GIS account menu.</li>
      <li>For any other request, contact us at the address below and we will handle it without delay.</li>
    </ul>

    <h2>6. Destruction of personal information</h2>
    <p>When the retention period ends or a member withdraws, the information is immediately deleted from the database so that it cannot be recovered. Expired sessions, temporary data and long-inactive accounts are deleted by an automatic daily cleanup job.</p>

    <h2>7. Security measures</h2>
    <ul>
      <li>Member identifiers are stored only as secret-key-based hashes instead of the original values, and login session data is also stored only as hashes.</li>
      <li>Login cookies use the HTTPS-only (Secure), script-access-blocking (HttpOnly) and cross-site restriction (SameSite) attributes.</li>
      <li>Forged requests from external sites (CSRF) and redirects to external addresses are blocked, and the number of requests is rate-limited.</li>
      <li>Secret keys and credentials are kept separate from the source code in encrypted storage.</li>
    </ul>

    <h2>8. Cookies and advertising</h2>
    <p>To keep this site free, we may show third-party ads such as Google AdSense. The following applies.</p>
    <ul>
      <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this site and other websites.</li>
      <li>Google may use advertising cookies (such as the DART cookie) to provide interest-based ads.</li>
      <li>You can opt out of personalized ads in <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>, and opt out of third-party vendors’ use of cookies at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">www.aboutads.info</a>.</li>
      <li>You can also block or delete cookies in your browser settings, although some features may be limited.</li>
    </ul>
    <p>For more on how Google uses advertising and cookies, see <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google’s advertising policies</a>.</p>

    <h2>9. Visit analytics (Google Analytics)</h2>
    <p>This site may use Google Analytics to analyze visit statistics. Google Analytics collects non-identifying statistics through cookies, and you can opt out with the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics Opt-out Browser Add-on</a>.</p>

    <h2>10. Provision of personal information to third parties</h2>
    <p>This site does not collect or store data you enter into the tools, and does not provide member information to third parties (except for the consignment of processing described in Section 4). Information collected for statistics and advertising is processed and retained under the policies of the service providers named above, such as Google.</p>

    <h2>11. External links and external data</h2>
    <p>Some tools (maps, coordinates, GIS, etc.) may call external map or data services such as OpenStreetMap and VWorld. The privacy policies of those services apply to their processing. This site is not responsible for how personal information is handled after you follow an external link.</p>

    <h2>12. Children’s privacy</h2>
    <p>This site is not primarily directed at children under 14, and children under 14 cannot sign up as members. We confirm that you are 14 or older at sign-up.</p>

    <h2>13. Changes to this policy</h2>
    <p>This policy may be revised in line with changes in law or in the service. Changes will be announced on this page at least 7 days before they take effect (30 days for changes unfavorable to members).</p>

    <h2>14. Chief Privacy Officer and contact</h2>
    <p>Chief Privacy Officer: the operator of this site. For requests to process, access or delete personal information and for inquiries about remedies for damages, please contact us below. You can also report or seek counseling on privacy infringements from the Personal Information Infringement Report Center (개인정보침해신고센터, privacy.kisa.or.kr, call 118 without an area code) and the Personal Information Dispute Mediation Committee (개인정보분쟁조정위원회, www.kopico.go.kr, 1833-6972).</p>
    <ul>
      <li>Email: <a href="mailto:gemini2k@naver.com">gemini2k@naver.com</a></li>
    </ul>
