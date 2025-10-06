1. Project Title: CSV to JSON Converter

2. Project Description: This project converts a spreadsheet saved as a CSV file (as saved by Microsoft Excel) into a JSON format and downloads it as a file.

3. How to install and run the project:

3.1. Spreadsheets are versatile tools for many organizations and projects.  They are excellent tools for data sets with less than 10,000 rows of data where the data is mainly static.  Spreadsheets allow teams to easily distribute the data via email and individuals can manipulate the data for their own specific requirements. However, spreadsheets are not easily accessed by outside software. This usually requires the spreadsheet to be converted into a format that other software can interpret such as JSON.  Converting the data in spreadsheets into other formats can be tedious without purchasing the appropriate add-ons. This software is a simple application that converts spreadsheets, saved in the CSV format, into a .json file so that the data can be used by other programs.

3.2. Spreadsheet Requirements. This software makes certain assumptions about how the data in the spreadsheet is saved. If these assumptions are not correct, then the data will likely not be converted into a JSON format correctly.

3.2.1. CSV Format. The software expects the data to be saved as text, with the data from each cell separated by a comma. If the data in the cell contains a comma, then the data for that cell will be contained withing quotation marks.

3.2.2. Return and new line characters. The software expects each row of the spreadsheet to terminate in a return character (\r) including the last row of data.  For line spacing within each cell, the software expects those to be captured as new line characters (\n).

3.2.3. First Row. The software expects the first row of data to be the column titles for the spreadsheet. Each cell, excluding the first row, in the spreadsheet will be converted into a key-value pair in the JSON format. The column name will be the key while the data in the cell will be the value.

3.2.4. Multiple Entries in a Cell. The software expectes entries within a cell to be seperated by the vertical dash / pipe "|" character.

3.3. To use the software, copy the index.html, app.js, and style.css files into a folder and then open the index.html file by clicking on it or with any web browser.

4. How to use the project:

4.1 Once opening the index.html file, click on the “Choose File” button to select a file to open.  This will open the File Explorer to allow you to select which file to open.  In File Explorer, you will likely need to change the file setting from “Custom files” to “All files” to make the files visible for selection.

4.2 Select the CSV file you wish to convert.

4.3. The program will read the first row of data in the spreadsheet as the column names.  The column names will be used as the key in the key-value pair for each cell in the column. A dialogue box will open asking the user for the following inputs:

4.3.1. Number of entries: For each column the user selects whether the cells in the column should be interpreted as a single entry or as multiple entries. 

4.3.1.1. Select “Single entry” if the data in each individual cell in that column should be captured as individual single values in the key-value pair where the column title is the key and the data in the cell is the value.  

4.3.1.2. Select “Multiple entries” if the data in each individual cell in that column could contain multiple entries. The data in the cell will be converted into an array. Entries within the cell should be separated by the vertical dash / pipe "|" character. Each entry will be captured as an element in the array.  The array will be the value in the key-value pair where the column title is the key and the array is the value.

4.3.2. Input File Name: the user can choose which file name to save the .json file with.

4.4. Press the “Create JSON file” button to convert the CSV spreadsheet into JSON formatted text.

4.5. Array. The data is saved an array. If you wish to save the data as an object, after the file has been saved, you can open the file and manually change the opening and closing brackets from "[]" to "{}"

5. License: MIT