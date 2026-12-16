# Google Sheet + Apps Script setup (5 minutes)

1. Go to sheets.new and name it "Job Match Arena DB".
2. Extensions > Apps Script. Delete the default code, paste all of Code.gs.
3. Change CLASS_CODE (students use it) and LECTURER_PIN (only you). 
4. Select function `setup` > Run > allow permissions. The 5 tabs are created (Groups, Matches, Verdicts, Judge, Scores).
5. Deploy > New deployment > type Web app > Execute as: Me > Who has access: Anyone > Deploy. Copy the Web App URL.
6. Open config.js and set url (the Web App URL) and code (same as CLASS_CODE). Upload to GitHub Pages.
7. In the app: Lecturer panel > Database > enter PIN > Test connection.

Note: sync does not work in the claude.ai preview, only on GitHub Pages or any normal host.
If you edit Code.gs later: Deploy > Manage deployments > Edit > New version.
