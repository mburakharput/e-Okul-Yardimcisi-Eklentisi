<h1 align="center">Öğretmen Asistanı e-Okul Yardımcısı</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.12.6-2563EB" alt="Version 2.12.6" />
  <img src="https://img.shields.io/badge/Microsoft%20Edge-Extension-0078D7?logo=microsoftedge&logoColor=white" alt="Microsoft Edge" />
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Dil-Türkçe-E30A17?style=for-the-badge" alt="Türkçe" /></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/Language-English-2563EB?style=for-the-badge" alt="English" /></a>
</p>

---

Separate development repository for the original e-Okul extension. Version: **2.12.6**.

The Öğretmen Asistanı application no longer keeps this extension's source files or previous installation packages in its own repository.

## Installation

`ogretmen-asistani-e-okul-yardimcisi-2.12.6.zip` is the complete source package, including vendor libraries and icons. Extract the package and load the extracted folder from the Edge extensions page. After updating the files in an existing installation, reload the extension, the application page, and the e-Okul page.

## Importing the Student List

In the application, select **Update from e-Okul** (*e-Okul’dan güncelle*) in the relevant fifth-grade student list. In the single open e-Okul tab, select the class section and Turkish language course, open the student list, and import it into the application as a preview. New student records require separate approval. This operation does not save grades in e-Okul.

The academic year and class section must match. Navigation stops if there are unsaved grade changes. If a login or security code is required, the user completes that step.

The persistent absentee group is not derived from a range of student numbers; it is managed using the students selected by the teacher in the application.

Existing grade, date, library, reading, remarks, and photo tools have been retained. Third-party licenses are located in the vendor folder.
