//references to index.html elements
const selectFileButton = document.querySelector("#selectFileButton");
const dialogBox = document.querySelector("#dialogueBox");
const form = document.querySelector("#userForm");
const redXButton = document.querySelector("#redXButton");
const labelDiv = document.querySelector("#labelDiv");
const entriesDiv = document.querySelector("#entriesDiv");
const dataDiv = document.querySelector("#dataDiv");
const messageText = document.querySelector("#numberOfRowsText");

//event listeners
selectFileButton.addEventListener("change", GetData);
form.addEventListener("submit", SaveJSONFile);
redXButton.addEventListener("click", CloseDialogueBox);

//global variables
const prohibitedCharacters = ["/", "\\", ":", "*", "?", "\"", "<", ">", "|", "."];
let CSVText = "";
let textArray = [];
let columnNames = [];
let commaPositions = [];
let quotePositions = [];
let returnPositions = [];

class FormAnswers {
    numberOfEntriesArray = [];
    dataTypeArray = [];
    fileName;
}

//This section of code runs after the "Choose File" button is clicked and the user selects a file to convert.
//It opens a dialogue box displaying the column names and asks the user for inputs about how to parse the remaining data
//************************************************************************************************************************ */

async function GetData(event){
    ResetGlobalVariables();
    CSVText = await HandleFileSelection(event);
    textArray = [...CSVText];
    commaPositions = GetCharacterPositions(textArray, ",");
    quotePositions = GetCharacterPositions(textArray, '"');
    returnPositions = GetCharacterPositions(textArray, "\r");
    columnNames = ParseLine(0, 0);
    OpenUserInputMenu();
}

function ResetGlobalVariables(){
    labelDiv.replaceChildren();
    entriesDiv.replaceChildren();
    dataDiv.replaceChildren();
    CSVText = "";
    textArray = [];
    columnNames = [];
    commaPositions = [];
    quotePositions = [];
    returnPositions = [];
}

function HandleFileSelection(event) {
    return new Promise((resolve) => {
        const file = event.target.files[0];
          
        // Read the file
        const reader = new FileReader();
        reader.onload = () => {
            resolve(reader.result);
        }
        reader.onerror = () => {
            showMessage("Error reading the file. Please try again.", "error");
        }
        reader.readAsText(file);
    });
}

function GetCharacterPositions(textArray, character){
    const positions = [];
    for (i = 0; i < textArray.length; i++){
        if (textArray[i] === character) {positions.push(i);}
    }
    return positions;
}

function OpenUserInputMenu(){
    //list the column names and create inputs for each column
    let i = -1;
    columnNames.forEach((entry) =>{
        i++;
        const newId = "column" + i;
        //console.log(entry);

        //create the label
        const newLabelDiv = document.createElement("div");
        newLabelDiv.classList.add("inputDiv")
        const newLabel = document.createElement("label");
        newLabel.setAttribute("for", newId);
        newLabel.textContent = entry;
        newLabelDiv.appendChild(newLabel);
        labelDiv.appendChild(newLabelDiv);

        //create the dropdown for one or multiple entries per cell
        const newEntriesDiv = document.createElement("div");
        newEntriesDiv.classList.add("inputDiv");
        const numberOfEntriesDropDown = document.createElement("select");
        numberOfEntriesDropDown.setAttribute("name", "entries-column");
        numberOfEntriesDropDown.setAttribute("id", newId);
        numberOfEntriesDropDown.setAttribute("required", true);
        const entriesOptionOne = document.createElement("option");
        entriesOptionOne.text = "1";
        entriesOptionOne.value = false;
        const entriesOptionTwo = document.createElement("option");
        entriesOptionTwo.text = "Multiple";
        entriesOptionTwo.value = true;
        numberOfEntriesDropDown.add(entriesOptionOne);
        numberOfEntriesDropDown.add(entriesOptionTwo);
        newEntriesDiv.appendChild(numberOfEntriesDropDown);
        entriesDiv.appendChild(newEntriesDiv);

        //create the dropdown for the data type
        const newDataDiv = document.createElement("div");
        newDataDiv.classList.add("inputDiv");
        const dataDropDown = document.createElement("select");
        dataDropDown.setAttribute("name", "data-column");
        dataDropDown.setAttribute("required", true);
        const dataOptionOne = document.createElement("option");
        dataOptionOne.text = "Text";
        dataOptionOne.value = "text";
        const dataOptionTwo = document.createElement("option");
        dataOptionTwo.text = "Number";
        dataOptionTwo.value = "number";
        const dataOptionThree = document.createElement("option");
        dataOptionThree.text = "Boolean";
        dataOptionThree.value = "boolean";
        dataDropDown.add(dataOptionOne);
        dataDropDown.add(dataOptionTwo);
        dataDropDown.add(dataOptionThree);
        newDataDiv.appendChild(dataDropDown);
        dataDiv.appendChild(newDataDiv);
    });

    //Display message stating # of rows of data
    messageText.textContent = (returnPositions.length-1) + " rows of data found in file.";

    dialogBox.showModal();
}

//This section of code runs when the red x button on the dialogue box is clicked to reset the app
function CloseDialogueBox(){
    ResetGlobalVariables();
    dialogBox.close();
}

//************************************************************************************************************************ */


//This section of code runs after the clicks the "Create JSON File" button on the dialogue box
//It takes the user inputs and parses the remaining data and then downloads it as a JSON file
//************************************************************************************************************************ */
function SaveJSONFile(event){
    const formData = GetFormData(event);
    const userInputs = GetUserInputs(formData);
    //console.log(userInputs);
    const parsedText = ParseText(userInputs);
    const JSONFormattedText = GenerateJSONText(parsedText,userInputs);
    
    // Create the blob and blob URL.
    const saveFile = new Blob([JSONFormattedText], {type: "text/plain"});
    const blobURL = URL.createObjectURL(saveFile);
    
    // Create the `<a download>` element and append it invisibly.
    const a = document.createElement('a');
    a.href = blobURL;
    a.download = userInputs.fileName;
    a.style.display = 'none';
    document.body.append(a);
    
    // Programmatically click the element.
    a.click();
    
    // Revoke the blob URL and remove the element.
    setTimeout(() => {
    URL.revokeObjectURL(blobURL);
    a.remove();
    }, 1000);
    dialogBox.close();
}

function GetFormData(event){
    event.preventDefault();
    const formData = new FormData(event.target);
    return formData;
}

function GetUserInputs(formData){
    const userInputs = new FormAnswers();
    const entriesColumn = formData.getAll("entries-column");
    entriesColumn.forEach((entry) =>{
        if (entry.toLowerCase() === "true") {userInputs.numberOfEntriesArray.push(true);}
        else { userInputs.numberOfEntriesArray.push(false);}
    });
    userInputs.dataTypeArray = formData.getAll("data-column");
    
    //validate file name
    let fileName = "";
    const prohibitedCharactersUsed = [];
    const userFileName = formData.get("file-name-input");
    const fileNameArray = [...userFileName];
    fileNameArray.forEach((character) => {
        if (prohibitedCharacters.includes(character)) { prohibitedCharactersUsed.push(character); }
        else { fileName = fileName + character; }
    });
    if (prohibitedCharactersUsed.length > 0) {
        let alertText = "The following prohibited characters were removed from the suggested filename: ";
        for (let i = 0; i < prohibitedCharactersUsed.length; i++) { alertText = alertText + prohibitedCharactersUsed[i] + " "; }
        alert(alertText);
    }
    if (fileName == "") { userInputs.fileName = "CSV Text.json";}
    else {userInputs.fileName = fileName + ".json";}
    
    return userInputs;
}

function ParseText(userInputs) {
    const parsedText = [];
    for (row = 1; row < returnPositions.length; row++){
        const columns = ParseLine(row);
        const parsedRow = [];
        for (column = 0; column < columnNames.length; column++){
            if (userInputs.numberOfEntriesArray[column]) {
                //console.log("multiple entries selected for column " + column);
                const subEntryArray = ParseEntry(columns[column]);
                parsedRow.push(subEntryArray);
             }
                else { parsedRow.push(columns[column]); }
        }
        parsedText.push(parsedRow);
    }

    return parsedText;
}

function ParseLine(row){
    const lineParse = [];
    let startingIndex = 0;
    if (row > 0) { startingIndex = returnPositions[(row-1)] + 1; }
    let endOfLineIndex = textArray.length - 1;
    if (row < (returnPositions.length - 1)) { endOfLineIndex = returnPositions[row]; }
    let currentIndex = startingIndex;
    let nextIndex = startingIndex;
    while (currentIndex < endOfLineIndex){
        //console.log("current index: " + currentIndex);
        //console.log("ending index is " + endOfLineIndex);
        nextIndex = commaPositions.find((comma) => comma > currentIndex);
        //console.log("The next comma index is at: " + nextIndex);
        if (textArray[currentIndex] === ",") {currentIndex++; }
        if (textArray[currentIndex] === "\n") {currentIndex++; } 
        if (textArray[currentIndex] === '"') {
            const quoteIndex = quotePositions.indexOf(currentIndex);
            nextIndex = quotePositions[(quoteIndex + 1)];
            currentIndex++;
        }
        if (textArray[currentIndex] === "\n") {currentIndex++; }
        if ( (typeof nextIndex === "undefined") || (nextIndex > endOfLineIndex) ) { nextIndex = endOfLineIndex; }
        const textString = CSVText.slice(currentIndex, nextIndex);
        lineParse.push(textString);
        //console.log("the string captured is: " + textString);
        if (textArray[nextIndex] === '"') { nextIndex++; }
        currentIndex = nextIndex;
    }

    return lineParse;
}

function ParseEntry (entryText){
    //console.log("the starting text is: " + entryText);
    const entryArray = [];
    subStringArray  = [...entryText];
    const verticalBarPositions = [];
    for (i = 0; i < subStringArray.length; i++) {if (subStringArray[i] === "|") {verticalBarPositions.push(i);}}
    //console.log("the verticla bar positions for the text are at:");
    //console.log(verticlaBarPositions);
    const startingIndex = 0;
    const endIndex = subStringArray.length - 1;
    //console.log("the string length is: " + subStringArray.length);
    //console.log("the end index is: " + endIndex);
    //console.log("the last character is: " + subStringArray[endIndex]);
    let currentIndex = startingIndex;
    let nextIndex = startingIndex;
    while (currentIndex < endIndex){
        let textString="";
        //console.log("current index: " + currentIndex);
        nextIndex = verticalBarPositions.find((bar) => bar > currentIndex);
        //console.log("The next vertical bar index is at: " + nextIndex);
        if (subStringArray[currentIndex] === "|") {currentIndex++; }
        if ( (typeof nextIndex === "undefined") )
            { 
                nextIndex = endIndex;
                textString = entryText.slice(currentIndex);
            }
        else {textString = entryText.slice(currentIndex, nextIndex);}
        entryArray.push(textString);
        //console.log("the string captured is: " + textString);
        currentIndex = nextIndex;
    }
    return entryArray;
}

function GenerateJSONText(parsedText,userInputs) {
    let textString = "";
    let formattedText = null;

    //open array
    textString = textString + "["
    
    for (let row = 0; row < (returnPositions.length - 1); row++){
        //open object
        textString = textString + "{"
        
        for (let column = 0; column < columnNames.length; column++){
            textString = textString + "\"" + columnNames[column] + "\":";
            if (userInputs.numberOfEntriesArray[column]){
                //open array
                textString = textString + "[";

                for (let i = 0; i < parsedText[row][column].length; i++){
                    if (userInputs.dataTypeArray[column] === "text") { textString = textString + "\"";}
                    formattedText = FormatText(parsedText[row][column][i], userInputs.dataTypeArray[column]);
                    textString = textString + formattedText;
                    if (userInputs.dataTypeArray[column] === "text") { textString = textString + "\"";}
                    if (i < (parsedText[row][column].length - 1)) { textString = textString + ",";}
                }

                //close array
                textString = textString + "]";
            }
            else {
                if (userInputs.dataTypeArray[column] === "text") { textString = textString + "\"";}
                formattedText = FormatText(parsedText[row][column], userInputs.dataTypeArray[column]);
                textString = textString + formattedText;
                if (userInputs.dataTypeArray[column] === "text") { textString = textString + "\"";}
            } 
            if (column < (columnNames.length - 1)) { textString = textString + ","; }
        }

        //close object
        textString = textString + "}";
        if (row < (returnPositions.length - 2)) { textString = textString + ","; }
    }

    //close array
    textString = textString + "]";

    //convert new line characters into JSON format
    const textStringArray = [...textString];
    let jsonString = [];
    for (let i = 0; i < textStringArray.length; i++){
        if (textStringArray[i] === "\n"){ jsonString = jsonString + "\\" + "\\" + "n";}
        else { jsonString = jsonString + textStringArray[i]; }
    }

    return jsonString;
}

function FormatText(unformattedText, dataType){
    const trimmedText = unformattedText.trim();
    let formattedText = "null";
    if (dataType === "text") { formattedText = unformattedText; }
    if (dataType === "number" & trimmedText != "") { formattedText = trimmedText; }
    if (dataType === "boolean"){
        const lowerCaseText = trimmedText.toLowerCase();
        const firstIndex = lowerCaseText.slice(0,1);
        if (firstIndex === "t") { formattedText = "true"; }
        if (firstIndex === "f") { formattedText = "false"; }
    }

    return formattedText;
}

