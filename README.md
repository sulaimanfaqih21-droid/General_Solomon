# Attendance Web App

A simple web-based attendance application that uses Google Sheets as its data store.

## Features

- Login with username and password stored in the `Users` sheet.
- Home page with navigation placeholders for attendance data, leave requests, feedback, and warnings.
- Role based menu: "Super Admin" users can see additional menu for uploaded locations and photos.
- Daily attendance form allowing employees to submit status (`Hadir`, `Sakit`, `Izin`), upload photos, and send current location.
- Records attendance into the `Absensi` sheet with columns: ID, Username, Date, Time, Status, Reason, Location and file names.

## Setup

1. Create a Google Cloud service account with access to Google Sheets API and download the credentials JSON file.
2. Share your Spreadsheet with the service account email.
3. Set environment variables:
   - `SHEET_ID` - ID of the spreadsheet.
   - `GOOGLE_APPLICATION_CREDENTIALS` - path to the service account JSON file.
4. Install dependencies (requires internet access):

   ```bash
   npm install
   ```

5. Run the application:

   ```bash
   npm start
   ```

The server will start at `http://localhost:3000`.

## Notes

- The spreadsheet must contain sheets named `Users` and `Absensi`.
- Geolocation relies on browser support; users must allow access.
- Uploaded images are stored temporarily in the `uploads/` directory.

