<!--META {"title":"Privacy Policy — gemini2k Tools","desc":"Privacy Policy of gemini2k Tools (gemini2k.co.kr). Your input is never sent to our server, no ads are currently shown, and cookies are used for visit analytics."}-->
<h1>Privacy Policy</h1>
    <p class="lead">gemini2k Tools (<strong>gemini2k.co.kr</strong>, “this site”) explains below how it handles personal information, in accordance with Article 30 of Korea’s Personal Information Protection Act (PIPA). This site is run by an individual on a non-commercial basis.</p>
    <p class="upd">Effective date: December 19, 2026 (announced December 12, 2026) · <a href="#history">Revision history and previous versions</a> · This English version is a translation for convenience; if it differs from the Korean original, the Korean version prevails.</p>
    <div class="notice"><strong>Summary</strong> — ① What you enter into the tools is processed only in your browser and is not sent to our server. ② Membership is optional, and we do not collect email addresses, real names or phone numbers. ③ <strong>No advertising of any kind is currently shown on this site.</strong> ④ Google Analytics cookies are used for visit statistics, and you can refuse them.</div>
    <ol class="toc">
      <li><a href="#p1">Core principle</a></li><li><a href="#p2">Purposes, items, legal bases and retention</a></li><li><a href="#p3">Outsourcing and overseas transfer</a></li><li><a href="#p4">Provision to third parties</a></li><li><a href="#p5">Destruction</a></li><li><a href="#p6">Your rights</a></li><li><a href="#p7">Security measures</a></li><li><a href="#p8">Cookies and advertising</a></li><li><a href="#p9">External services and links</a></li><li><a href="#p10">Children under 14</a></li><li><a href="#p11">Automated decisions</a></li><li><a href="#p12">Privacy officer</a></li><li><a href="#p13">Remedies</a></li><li><a href="#history">Changes and revision history</a></li>
    </ol>

    <h2 id="p1">1. Core principle — tools run only inside your browser</h2>
    <p>Every tool on this site (character counting, unit and coordinate conversion, image/PDF processing, personal-data de-identification, etc.) runs only inside your browser. Text, files, coordinates and other data you enter or upload are never sent to or stored on our server, and results stay on your device. The only exception is when a signed-in member presses “☁ Save work”; even then only that tool’s input fields are saved to the member’s own account, never the files themselves (see 2-B). Tools that handle personal data, locations or secrets have no save-work feature.</p>

    <h2 id="p2">2. Purposes, items, legal bases and retention periods</h2>
    <p><strong>A. All visitors (collected automatically)</strong> — If you use the tools without signing up, we do not collect information that directly identifies you, such as your name or contact details. For visit statistics, the following is collected automatically through cookies; details and how to refuse are in Section 8.</p>
    <table class="ptable">
      <tr><th>Item</th><th>Details</th></tr>
      <tr><td>Items</td><td>Cookie identifier, pages visited and time, referrer, device and browser type, approximate region (country/city level)</td></tr>
      <tr><td>Purpose</td><td>Improving the service through visit statistics</td></tr>
      <tr><td>Legal basis</td><td>PIPA Article 15(1)(6) (legitimate interest in operating and improving the service; you may refuse at any time)</td></tr>
      <tr><td>Retention</td><td>According to the Google Analytics data-retention setting (up to 14 months)</td></tr>
    </table>

    <p><strong>B. Members (optional)</strong> — Users who want members-only features such as saving and syncing work can sign up with a Google, Kakao or Naver account. Signing up is optional; all public tools remain available without it.</p>
    <table class="ptable">
      <tr><th>Item</th><th>Details</th></tr>
      <tr><td>Collected</td><td>(Required) The member identifier issued by the login provider — stored only as an encrypted hash (HMAC-SHA256), never in original form; a nickname set on this site; sign-up and last-login times; time and version of terms consent; confirmation of being 14 or older<br/>(Optional) Kakao/Naver nickname (only to suggest a default nickname, if you consent)<br/>(When used) Work data you choose to save</td></tr>
      <tr><td>Not collected</td><td>Email address, real name, phone number, date of birth, gender, profile photo</td></tr>
      <tr><td>Purpose</td><td>Identifying members and keeping them signed in, saving and syncing work across devices, providing members-only features, preventing abuse</td></tr>
      <tr><td>Legal basis</td><td>Your consent at sign-up (Article 15(1)(1)) and performance of the membership service contract (Article 15(1)(4))</td></tr>
      <tr><td>Retention</td><td>Destroyed immediately upon withdrawal. Accounts with no login for 2+ years are destroyed automatically. Login sessions last up to 30 days; temporary sign-up/login data is deleted after 10 minutes</td></tr>
    </table>
    <p>Member information is not used for any other purpose and is never combined with analytics or advertising identifiers.</p>

    <p><strong>C. Web GIS integration (optional)</strong> — Only if you sign in to the web GIS (gis.gemini2k.co.kr) with the same account is the following stored by the web GIS. Without signing in, no personal data is stored there, and map and analysis features are the same either way.</p>
    <table class="ptable">
      <tr><th>Item</th><th>Details</th></tr>
      <tr><td>Stored</td><td>Internal member number (a random value — no nickname or login-provider data), map bookmarks you save (name, map center, zoom level, active layer numbers; up to 30), layer display settings (visibility, opacity, rendering, style; within 16 KB)</td></tr>
      <tr><td>Purpose</td><td>Saving and loading personal bookmarks and display settings in the web GIS</td></tr>
      <tr><td>Legal basis</td><td>Performance of the membership service contract (Article 15(1)(4))</td></tr>
      <tr><td>Retention</td><td>Destroyed immediately when you choose “Delete my data stored in this GIS” in the web GIS account menu. If you withdraw from the unified account, deletion is also requested from the web GIS and completed within 1 day (retried daily if the web GIS server is down)</td></tr>
    </table>

    <h2 id="p3">3. Outsourcing of processing and overseas transfer</h2>
    <p>This site does not run its own servers; it entrusts storage and processing of member information to the cloud providers below. Because they are foreign entities or process data abroad, the following is disclosed under PIPA Article 28-8(1)(3) (outsourcing/storage necessary to perform a contract, disclosed in this policy).</p>
    <table class="ptable">
      <tr><th>Recipient (contact)</th><th>Country / location</th><th>Task</th><th>Items transferred</th></tr>
      <tr><td>Cloudflare, Inc.<br/>(privacyquestions@cloudflare.com)</td><td>US entity · Database (D1) stored in Cloudflare data centers in the Asia-Pacific (APAC) region (no replication to other regions; Cloudflare does not disclose the specific country) · requests handled at the data center nearest the user</td><td>Running the member server (Workers) and database (D1)</td><td>All member information in 2-B</td></tr>
      <tr><td>Supabase Pte. Ltd.<br/>(privacy@supabase.com)</td><td>Singapore entity · stored in Korea (Seoul region)</td><td>Running the web GIS database</td><td>Web GIS items in 2-C</td></tr>
      <tr><td>Render Services, Inc.<br/>(privacy@render.com)</td><td>US entity · processed in Singapore</td><td>Running the web GIS server</td><td>Web GIS items in 2-C</td></tr>
      <tr><td>Vercel Inc.<br/>(privacy@vercel.com)</td><td>US entity · processed in Korea (Seoul region)</td><td>Serving web GIS pages and relaying requests</td><td>Web GIS items in 2-C (in transit)</td></tr>
    </table>
    <ul>
      <li>Timing and method: transmitted over an encrypted connection (HTTPS) each time you sign up, sign in or save</li>
      <li>Purpose and retention: the same as in Section 2</li>
      <li>How to refuse and its effect: if you do not sign up or sign in to the web GIS, or if you withdraw, nothing is transferred. You then lose only member features such as saving work; public tools and web GIS maps and analysis remain available.</li>
    </ul>
    <p>During social login you go through Google’s, Kakao’s or Naver’s own consent screen, and that provider’s privacy policy also applies.</p>

    <h2 id="p4">4. Provision to third parties</h2>
    <p>This site does not collect or store data entered into the tools and does not provide member information to third parties (except the outsourcing in Section 3), unless specifically required by law.</p>

    <h2 id="p5">5. Destruction procedure and method</h2>
    <p>When the retention period ends or a member withdraws, the information is deleted from the database immediately and irrecoverably. Expired sessions, temporary data and long-inactive accounts are deleted by a daily automated job. No personal information is kept on paper.</p>

    <h2 id="p6">6. Your rights and how to exercise them</h2>
    <ul>
      <li><strong>Access and download:</strong> In “My account” you can download your information and saved data as a JSON file.</li>
      <li><strong>Correction:</strong> You can change your nickname in “My account”.</li>
      <li><strong>Deletion / withdrawal (suspension of processing):</strong> You can withdraw at any time in “My account”; your account, linked data and saved data are deleted immediately.</li>
      <li><strong>Disconnecting:</strong> You can also disconnect this site in your login provider’s settings.</li>
      <li><strong>Deleting web GIS data:</strong> Use “Delete my data stored in this GIS” in the web GIS account menu to erase bookmarks and display settings immediately.</li>
      <li><strong>Other requests:</strong> Email the address in Section 12; after verifying your identity we will reply with the result within 10 days. Requests may also be made through a representative such as a legal guardian or an authorized person.</li>
    </ul>

    <h2 id="p7">7. Security measures</h2>
    <ul>
      <li>Member identifiers and login-session data are stored only as secret-key-based hashes, never in original form.</li>
      <li>Login cookies use the Secure (HTTPS only), HttpOnly and SameSite attributes.</li>
      <li>Forged cross-site requests (CSRF) and open redirects are blocked, and request rates are limited.</li>
      <li>Secret keys and credentials are kept in an encrypted store separate from the source code, and administrative access is limited to the single operator.</li>
    </ul>

    <h2 id="p8">8. Cookies and similar technologies, how to refuse, and advertising</h2>
    <p><strong>A. Visit analytics (Google Analytics)</strong> — This site uses Google Analytics 4 for visit statistics. Google Analytics collects visit information using a cookie identifier, and Google states that it does not store IP addresses. The operator sees only aggregated statistics that cannot identify individuals. You can refuse collection with the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics Opt-out Browser Add-on</a>.</p>
    <p><strong>B. Advertising — none currently shown</strong> — <strong>No advertising of any kind is currently shown on this site, and it earns no advertising revenue.</strong> However, a Google AdSense review script is included on the pages for possible future advertising, and when it loads Google may set or read cookies under its own policies. If advertising is ever introduced, this policy will be revised and announced beforehand. See <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google’s advertising policies</a> for how Google uses cookies; you can opt out of personalized ads in <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>.</p>
    <p><strong>C. Refusing in your browser</strong> — You can block or delete cookies in your browser settings (e.g., Chrome Settings › Privacy and security › Third-party cookies; Edge Settings › Cookies and site permissions). All tools work without cookies; blocking the login cookie disables only member features.</p>
    <p><strong>D. Browser storage</strong> — History, favorites and display settings of some tools are stored only in your browser’s local storage (localStorage) and are not sent to this site. They are deleted when you clear your browser data.</p>

    <h2 id="p9">9. External services and links</h2>
    <p>Some tools (maps, coordinates, GIS, etc.) may call external map and data services such as OpenStreetMap and VWorld, which may receive connection information such as your IP address. Those services’ own policies apply. This site is not responsible for how personal information is handled after you follow an external link.</p>

    <h2 id="p10">10. Children under 14</h2>
    <p>This site is not aimed at children under 14, and children under 14 cannot become members. Age 14 or older is confirmed at sign-up.</p>

    <h2 id="p11">11. Automated decisions</h2>
    <p>This site does not make decisions that significantly affect your rights or obligations by fully automated means (PIPA Article 37-2).</p>

    <h2 id="p12">12. Privacy officer</h2>
    <p>This site is run by an individual, and the operator serves as the privacy officer. Please contact the address below for processing, access, correction or deletion requests and for inquiries or complaints.</p>
    <ul>
      <li>Privacy officer: the operator of this site</li>
      <li>Email: <a href="mailto:gemini2k@naver.com">gemini2k@naver.com</a></li>
    </ul>

    <h2 id="p13">13. Remedies for infringement</h2>
    <p>For reports or counseling about privacy infringement, you may contact the following Korean authorities.</p>
    <ul>
      <li>Personal Information Infringement Report Center: privacy.kisa.or.kr / 118 (in Korea)</li>
      <li>Personal Information Dispute Mediation Committee: www.kopico.go.kr / 1833-6972</li>
      <li>Supreme Prosecutors’ Office: www.spo.go.kr / 1301 (in Korea)</li>
      <li>Korean National Police Agency: ecrm.police.go.kr / 182 (in Korea)</li>
    </ul>

    <h2 id="history">14. Changes and revision history</h2>
    <p>This policy may be revised as laws or the service change. Changes are announced on this page 7 days before they take effect (30 days for changes unfavorable to users). Previous versions are available below.</p>
    <table class="ptable hist">
      <tr><th>Effective</th><th>Announced</th><th>Main changes</th><th>Full text</th></tr>
      <tr><td>Dec 19, 2026</td><td>Dec 12, 2026</td><td>Specified the storage location of the Cloudflare database (D1) in the overseas transfer table as the Asia-Pacific (APAC) region</td><td>Current</td></tr>
      <tr><td>Dec 12, 2026</td><td>Dec 5, 2026</td><td>Stated that no ads are currently shown; added legal bases, recipients’ contacts and transfer timing; corrected the Supabase contracting entity (Supabase Pte. Ltd.); completed the privacy officer and remedy authorities (prosecutors, police); added automated decisions; detailed how to refuse cookies; published revision history</td><td><a href="privacy-20261212.html">View</a></td></tr>
      <tr><td>Dec 7, 2026</td><td>Nov 30, 2026</td><td>Added web GIS integration (optional) and outsourcing (Supabase, Render, Vercel)</td><td><a href="privacy-20261207.html">View</a></td></tr>
      <tr><td>Nov 30, 2026</td><td>Nov 29, 2026</td><td>Introduced membership — member data, overseas transfer, rights, destruction and security measures</td><td><a href="privacy-20261130.html">View</a></td></tr>
      <tr><td>Jun 25, 2026</td><td>—</td><td>First version</td><td><a href="privacy-20260625.html">View</a></td></tr>
    </table>
