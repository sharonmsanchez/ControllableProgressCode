//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// GENERAL VARIABLES
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
console.log("24 MARCH 2026")
// exp wide variales
var has_undefined_values = true; // form
var uid // prolific ID
var resultJson; // data 

var doTraining = true; // testing: skip or do training
console.log("Training: ", doTraining)

// PAYMENT VARIABLES
var timeExp = 55; // min length of experiment
var budget = 10; // £/h experiment
var baseRate = (budget/60)*timeExp; // (£/60min)*timeExp -> Base rate per participant
// console.log(baseRate)
var totBonus = 0//1.50; // Bonus per participant
// var payout = baseRate + totBonus; // Total budget per participant
var payout = (baseRate + totBonus).toFixed(2)
payout = 8.5;
var finalBonus;
// var payout = (7.50/6)*timeExp/10; //  (7.50/6)=£1.25/10min payout participants
console.log(payout)

// TRIAL parameters
var nEnvironment = 1; //2 HA, LA
var nRlSession = 3; // 3
var trajType = 3; // 3
var nBlocks = trajType * nRlSession

var nTrialNoFeed = 0; //6 define number of no feedback trials
var nTrajTrials = 15;  //15 number of trajectory feedback trials
var nrlTrial = nTrajTrials + nTrialNoFeed; // TOT N of trajectory block trials

var squareColor = 0;
var squareName = 0;
var condition = 0; // HA/ LA
var session = 0; //"liking", "preference"
// var prefITI = 1000;


var nConfTrial = 4; //6->4, every N trial confidence rating
// var nTrialShuffle = ""; // shuffle position of animals every n trial
var attentionTrial = 1; //2, N of attention trials
var attentionScore;

// LA - save trajectories
var previousTarget;
var distancePoints;
var score;

var targetSuffix;
var forcedChoice = 0;
var figuresTrajectory = [];
var scoreTrajectory = [];
var figuresTrajectory_LA = [];
var scoreTrajectory_LA = [];
var newTarget;
var newSelectedStimuli;

// computer algorithm - Low agency
var computerPosition = 0;
var computerLabel = 0;
var computerPositionList = [];
var computerLabelList = [];

var prefConfChoice = 0;
var prefName = 0;
var trajectoryEnv = 0;
var agencyCondition = 0;

var rlInfoTrialNb = 0;
var rlBlockNb = 0;
var trialIndex = 0; // trial for conditional timeline

// console.log("NSess: ", nRlSession)
// console.log("Eval!: new")

var trialPerfRating = 0;
var perfRatingList = ["1D", "2D", "3D", "low"];
var trajSquare = 0; // for prefRating
//shuffle(["1D", "2D", "3D"])
var iPerfOrder = (Math.random()>0.5)+1;
console.log(iPerfOrder)

// participant choice
var pptPosition = 0;
var pptLabel = 0;
var pptPositionList = [];
var pptLabelList = [];
var pptCorrectPosition = 0;
var pptCorrectLabel = 0;
var pptCorrectPositionList = [];
var pptCorrectLabelList = [];
var item = 0;

var highIdx = [];
var incIdx = [];
var decIdx = [];

var highIdxAtt = [];
var incIdxAtt = [];
var decIdxAtt = [];

// for control rating
var env = 0;

var iPrefOptionOrder = (Math.random()>0.5)+1; // preferece option

// /******************************************************
// ********** test *********************
// *******************************************************
// condition = "High Agency";
// prefConfChoice = "1D";
var isMatching = 0;

// understanding right answers
var qUnderstanding =  { 
  ShapesDimensions: 'By height and width', 
  // EnvironmentType: 'In one enviroment you can choose from multiple option, in another you must choose one option', 
  RulePoints: 'The closest to the right combination of height and width, the more points', 
  // PointsChance: 'Probabilistic', 
  RuleExperiment: 'Changes sometimes'
  }

// Function to check if the response matches the correct answers
function checkResponse(correctAnswers, participantResponse) {
  // Get the keys (question codes) of the correctAnswers object
  var questionCodes = Object.keys(correctAnswers);

  // Check each question's response
  for (var i = 0; i < questionCodes.length; i++) {
    var questionCode = questionCodes[i];
    if (correctAnswers[questionCode] !== participantResponse[questionCode]) {
      // Response doesn't match for this question
      return false;
    }
  }

  // All responses match
  return true;
}

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// /******************************************************
// ********** INITIALIZING VARIABLES *********************
// *******************************************************
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

/* time frame*/
var timeChoiceConfirmation = 1500;
var timeInfoChoiceConfirmation = 1000; // related to display of info string
var timeRlChoiceConfirmation = 800;
var timeRlOutcome = 1500;
var timeAttention = 3000;

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%% Learning task related variables %%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

var rlInfoDisp = [];
var rlInfoInitialOutcome = [];
var rlInfoInitialChoiceOutcome = [];
var rlInfoInitialChoiceOutcomeText = [];
var lInfoLetter = ['incorrect','correct','no feedback']; // ['O', 'I;]
var rlInfoInitialOutcomeLeft = [];
var rlInfoInitialOutcomeRight = [];


//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// ICONS
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

// console.log("Fig", figData)


var imgTrajectories = [
  "icons/La plupart du temps<br>toujours bonne.png",
  "icons/Toujours moyenne.png",
  "icons/La plupart du temps<br>toujours mauvaise.png",
  "icons/S'améliorant.png", // Improving
  "icons/Se détériorant.png",
  "icons/Pas sûr.png",
  
]

// When multiple stimuli
console.log("Number of stimuli available: ", stimuli.length)
var newStimuli = stimuli; // from stimuli.js
newStimuli = newStimuli.map(subList => shuffle(subList)); // shuffle each list of stimuli
newStimuli = shuffle(newStimuli); // shuffle overall order of stimuli
// console.log("StimuliIniti", newStimuli)

var iStimuli = 0;
var icons = newStimuli[iStimuli];//newStimuli.shift();
// console.log("Stimuli", newStimuli)
// console.log("Stimuli", icons)

var iconsTrain = getRandomTrainStimuli(newStimuli); // training stimuli
// console.log(iconsTrain)

// trial points computations variables
// var figData;
var figData_s;
var target;
var targetPath = 0;
var distancePoints;
var trajDimensions;
// trajDimensions = shuffle([0,0,1]); // easy 
// trajDimensions = shuffle([0,1,1]); // medium
// trajDimensions = shuffle([1,1,1]); // hard



var gameNum;
var gameDim;
var prefChoices = [1, 2, 3];
var prefPairs= [1, 2, 3];; // This will store the generated pairs
var pairwiseTrials = []; // Array to store the trials for each pair
var pair;
// gameNum =[3, 4, 5]
// gameDim = ['couleur', 'orientation + texture', 'couleur + orientation + texture']
// prefChoices = generateChoices(gameNum, gameDim);
// console.log(prefChoices)

// save replay
var replay_inc = [];
var replay_dec = [];
var replay_high = [];
var game;

var replay;
var trajCounter_inc = 0;
var trajCounter_dec = 0;
var trajCounter_high = 0;

var trainReplay_inc = [];
var trainReplay_dec = [];
var trainReplay_high = [];

// console.log("Stimuli", findSmallestAndLargestFigures(icons, figData))
// const { smallest, largest } = findSmallestAndLargestFigures(icons, figData);
// console.log(smallest)

// init first computer choice
// computerPosition = getRandomInt(icons1.length);
var idxPositionList = shuffle([...Array(icons.length).keys()]);
computerPosition = idxPositionList.pop();

// console.log("Stimuli order: ", newStimuli)





//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// %%%%%%%%%%%%%%%%%%***SQUARE COLORS***%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

// dictionary of square colors + names
var colorDict = {
  "orange": ["orange", "O"],
  "#D62828": ["red", "R"], // #FA003F;  #E85F5C
  "#55B3B1": ["blue", "B"]
};

// list square colors, and randomise
var colors = shuffle(Object.keys(colorDict));
// console.log(colors);

// trajectory color dictionary
var trajDict = {
  "2D": colors[0],
  "3D": colors[1],
  "1D": colors[2],
}

// define vars for instructions, labels etc.
var incColor = trajDict["2D"]
var incColorName = colorDict[incColor][0]
var incColorLett = colorDict[incColor][1]

var decColor = trajDict["3D"]
var decColorName =colorDict[decColor][0]
var decColorLett =colorDict[decColor][1]

var highColor = trajDict["1D"]
var highColorName =colorDict[highColor][0]
var highColorLett =colorDict[highColor][1]
// console.log("Increasing Color HA: ", incColor)
// console.log("Deccreasing Color: HA", decColor)
// console.log("High Color: HA", highColor)
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// Feedback and color trajectories
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%
var incTrajectory = Array(nrlTrial).fill("2D")
var decTrajectory = Array(nrlTrial).fill("3D")
var highTrajectory = Array(nrlTrial).fill("1D")

// Traj INC-DEC & color traj
// var colorA = [highColor, incColor, decColor]
var colorA = shuffle([incColor, decColor, highColor])
var colorA = colorA.flatMap((e) => Array.from({ length: nrlTrial}, () => e));
var colorB = colorA.slice().reverse()

var trajectoryA = []; // inc - high
for (var i = 0; i < colorA.length; i++){
  trajItem = getKeyByValue(trajDict, colorA[i]);
  trajectoryA.push(trajItem)
}
var trajectoryB = trajectoryA.slice().reverse() // high - inc

// console.log("traj A",trajectoryA)
// console.log("traj A length",trajectoryA.length)
// console.log("traj B",trajectoryB)
// console.log("color A",colorA)
// console.log("color A length",colorA.length)

// down-up
var trajectorySessionA = Array(nRlSession).fill(trajectoryA).flat()
var colorSessionA = Array(nRlSession).fill(colorA).flat()
// down-up
var trajectorySessionB = Array(nRlSession).fill(trajectoryB).flat()
var colorSessionB = Array(nRlSession).fill(colorB).flat()
// console.log("Ses A",trajectorySessionA)
// console.log("Ses A length",trajectorySessionA.length)
// console.log("col A", colorSessionA)






//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// %%%%%%%%%%%%%%%%%%***LOW AGENCY***%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

var colorDict_LA = { // pastel red/green
  "#AB46D2": ["purple", "P"],
  "#6BCB77": ["green", "G"],  //
  "#964B00": ["brown", "B"]
  // "yellow": ["yellow", "Y"],
};

// list square colors, and randomise
var colors_LA = shuffle(Object.keys(colorDict_LA));
// console.log(colors);

// trajectory color dictionary
var trajDict_LA = {
  "2D": colors_LA[0],
  "3D": colors_LA[1],
  "1D": colors_LA[2]
}

// define vars for instructions, labels etc.
var incColor_LA = trajDict_LA["2D"]
var incColorName_LA = colorDict_LA[incColor_LA][0]
var incColorLett_LA = colorDict_LA[incColor_LA][1]

var decColor_LA = trajDict_LA["3D"]
var decColorName_LA =colorDict_LA[decColor_LA][0]
var decColorLett_LA =colorDict_LA[decColor_LA][1]

var highColor_LA = trajDict_LA["1D"]
var highColorName_LA =colorDict_LA[highColor_LA][0]
var highColorLett_LA =colorDict_LA[highColor_LA][1]

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// Feedback and color trajectories
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%

var colorC = shuffle([incColor_LA, decColor_LA, highColor_LA])
var colorC = colorC.flatMap((e) => Array.from({ length: nrlTrial}, () => e));
var colorD = colorC.slice().reverse()

var trajectoryC = [];
for (var i = 0; i < colorC.length; i++){
  trajItem = getKeyByValue(trajDict_LA, colorC[i]);
  trajectoryC.push(trajItem)
}
var trajectoryD = trajectoryC.slice().reverse()

// down-up
var colorSessionC = Array(nRlSession).fill(colorC).flat()
var trajectorySessionC = Array(nRlSession).fill(trajectoryC).flat()
// up - down
var colorSessionD = Array(nRlSession).fill(colorD).flat()
var trajectorySessionD = Array(nRlSession).fill(trajectoryD).flat()



////////////

// increase
var incHexColor = 0;
var incHexName = 0;
var incHexLetter = 0;
// decrease
var decHexColor = 0;
var decHexName = 0;
var decHexLetter = 0;
// high
var highHexColor = 0;
var highHexName = 0;
var highHexLetter = 0;



//%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// EXPERIMENT OVERALL
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%

// initialise and randomise trajectory sequence (for both HIGH/LOW AGENCY)
var trajectory = 0
var agency = 0
var colorTrajectory = 0
var probabilityTmpWin = 0
var trajectorySequence = 0;
var instAgency_HA = 0
var instAgency_LA = 0

// HA - High Agency
var agency_HA = 0
var trajectory_HA = 0
var colorTrajectory_HA = 0
var probabilityTmpWin_HA = 0
var trajectorySequence_HA = 0;
var iTrajectory2Start = (Math.random()>0.5)+1; //1 or 2 - starting trajectory random
// console.log("High Agency Trajectory Order: ", iTrajectory2Start)

/////// High Agency
if (iTrajectory2Start == 1) {
  // console.log(iTrajectory2Start)
  agency_HA = Array(nrlTrial*nRlSession*trajType).fill("High Agency")
  // trajectorySequence_HA = Array(nrlTrial*nRlSession*trajType).fill("descreasing-increasing")
  trajectory_HA = [].concat(trajectorySessionB)
  trajectoryOrder_HA =  [...new Set(trajectory_HA)].join('-');
  trajectorySequence_HA = Array(nrlTrial*nRlSession*trajType).fill(trajectoryOrder_HA)
  colorTrajectory_HA = [].concat(colorSessionB)
  // probabilityTmpWin_HA = [].concat(probabilityTmpWinSessionB)
  // console.log("sessionB: descreasing-increasing", trajectoryOrder_HA)
} else {
  // console.log(iTrajectory2Start)
  agency_HA = Array(nrlTrial*nRlSession*trajType).fill("High Agency")
  // trajectorySequence_HA = Array(nrlTrial*nRlSession*trajType).fill("increasing-decreasing")
  trajectory_HA = [].concat(trajectorySessionA)
  trajectoryOrder_HA =  [...new Set(trajectory_HA)].join('-');
  trajectorySequence_HA = Array(nrlTrial*nRlSession*trajType).fill(trajectoryOrder_HA)
  colorTrajectory_HA =[].concat(colorSessionA)
  // probabilityTmpWin_HA = [].concat(probabilityTmpWinSessionA)
  // console.log("sessionA: increasing-decreasing", trajectoryOrder_HA)
}

///////////
//////  Low Agency
///////////
var agency_LA = 0
var trajectory_LA = 0
var colorTrajectory_LA = 0
var probabilityTmpWin_LA = 0
var trajectorySequence_LA = 0;
var iTrajectory2Start_LA = (Math.random()>0.5)+1; //1 or 2 - starting trajectory random
// console.log("High Agency Trajectory Order: ", iTrajectory2Start)

if (iTrajectory2Start_LA == 1) {
  // console.log(iTrajectory2Start)
  agency_LA = Array(nrlTrial*nRlSession*trajType).fill("Low Agency")
  // trajectorySequence_LA = Array(nrlTrial*nRlSession*trajType).fill("descreasing-increasing")
  trajectory_LA = [].concat(trajectorySessionC)
  trajectoryOrder_LA =  [...new Set(trajectory_LA)].join('-');
  trajectorySequence_LA = Array(nrlTrial*nRlSession*trajType).fill(trajectoryOrder_LA)
  colorTrajectory_LA = [].concat(colorSessionC)
  // probabilityTmpWin_LA = [].concat(probabilityTmpWinSessionB)
  // console.log("sessionB: descreasing-increasing", trajectoryOrder_LA)
} else {
  // console.log(iTrajectory2Start)
  agency_LA = Array(nrlTrial*nRlSession*trajType).fill("Low Agency")
  // trajectorySequence_LA = Array(nrlTrial*nRlSession*trajType).fill("increasing-decreasing")
  trajectory_LA = [].concat(trajectorySessionD)
  trajectoryOrder_LA =  [...new Set(trajectory_LA)].join('-');
  trajectorySequence_LA = Array(nrlTrial*nRlSession*trajType).fill(trajectoryOrder_LA)
  colorTrajectory_LA =[].concat(colorSessionD)
  // probabilityTmpWin_LA = [].concat(probabilityTmpWinSessionA)
  // console.log("sessionA: increasing-decreasing", trajectoryOrder_LA)
}

// TRAJECTORY DEFINITION FOR ENTIRE EXPERIMENT
var iAgency2Start = (Math.random()>0.5)+1;
// console.log("Agency Condition Order: ", iAgency2Start)

// agency = [].concat(agency_HA) // only HA condition
// agencySequence = 'High Agency'
// trajectorySequence = [].concat(trajectorySequence_HA)
// trajectory = [].concat(trajectory_HA)
// colorTrajectory = [].concat(colorTrajectory_HA)
// probabilityTmpWin = [].concat(probabilityTmpWin_HA)
// instAgency_HA = "A"
// instAgency_LA = "B"

////////////// training
var colorTrainingHA = [highColor, incColor, decColor]
colorTrainingHA = colorTrainingHA.flatMap((e) => Array.from({ length: nrlTrial}, () => e));

var trajectoryTrainingHA = []; // inc - high
for (var i = 0; i < colorA.length; i++){
  trajItem = getKeyByValue(trajDict, colorTrainingHA[i]);
  trajectoryTrainingHA.push(trajItem)
}

// down-up
var trajectoryHA_train = Array(1).fill(trajectoryTrainingHA).flat()

var colorTrainingLA = [highColor_LA, incColor_LA, decColor_LA]
colorTrainingLA = colorTrainingLA.flatMap((e) => Array.from({ length: nrlTrial}, () => e));

var trajectoryTrainingLA = []; // inc - high
for (var i = 0; i < colorA.length; i++){
  trajItem = getKeyByValue(trajDict_LA, colorTrainingLA[i]);
  trajectoryTrainingLA.push(trajItem)
}

// down-up
var trajectoryLA_train = Array(1).fill(trajectoryTrainingLA).flat()


var trajectoryTraining = [].concat(trajectoryHA_train, trajectoryLA_train)

var agencyHA_train = Array(nrlTrial*trajType).fill("High Agency")
var agencyLA_train = Array(nrlTrial*trajType).fill("Low Agency")

var agencyTraining = [].concat(agencyHA_train, agencyLA_train)

// console.log("Train - Agency", agencyTraining)
// console.log("Train - Traj", trajectoryTraining)




// ############### FINAL trajectories for experiment
// agency = [].concat(agency_HA, agency_LA)
// trajectory = [].concat(trajectory_HA, trajectory_LA)


if (doTraining){
  agency = [].concat(agencyTraining,agency_HA, agency_LA)
  trajectory = [].concat(trajectoryTraining, trajectory_HA, trajectory_LA)
  
} else {
  agency = [].concat(agency_HA, agency_LA)
  trajectory = [].concat(trajectory_HA, trajectory_LA)
}



agencySequence = 'High Agency'
trajectorySequence = [].concat(trajectorySequence_HA, trajectorySequence_LA)
colorTrajectory = [].concat(colorTrajectory_HA, colorTrajectory_LA)
// probabilityTmpWin = [].concat(probabilityTmpWin_HA)
instAgency_HA = "A"
instAgency_LA = "B"

// console.log("agency HA", agency_HA)
// console.log("agency HA", agency_LA)
// console.log("agency HA leng ", agency_HA.length)
// console.log("agency HA leng ", agency_LA.length)

//// testing
console.log("trajectory", trajectory)
console.log("trajectory len",trajectory.length)
console.log("trajectory sequence: ", trajectorySequence)
console.log("trajectory sequence len",trajectorySequence.length)
console.log("agency condition ", agency)
console.log("agency condition len", agency.length)
console.log("color trajectory ", colorTrajectory)
console.log("color trajectory len", colorTrajectory.length)
//
// var feedbackTrajectory = probabilityTmpWin;
// console.log("feedbackTrajectory", feedbackTrajectory)
// console.log("feedbackTrajectory trial length", feedbackTrajectory.length)

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%% confidence
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// var vectorConf = getConfTrials();
var vectorConf = []
console.log("Conf: ", vectorConf)
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%% functions
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

function shuffle(array) {
  let currentIndex = array.length,  randomIndex;
  // While there remain elements to shuffle...
  while (currentIndex != 0) {
    // Pick a remaining element...
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
  return array;
}

// get key by value
function getKeyByValue(object, value) {
    return Object.keys(object).find(key => object[key] === value);
}

// functionnn for random Integer
function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

// function for random integer in interval
function randomInteger(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}
// function randomInteger(min, max) {
//   return Math.floor(Math.random() * (max - min + 1)) + min;
// }

// function to clean string of option value
function cleanOptionString(str){
  let clean_string =  str.substring(
    // str.indexOf("/") + 1,
    str.lastIndexOf("/") + 1,
    str.lastIndexOf(".")
  );
  return clean_string;
}

// function to clean string of option value
function cleanOptionString2(str){
  let clean_string =  str.substring(
    // str.indexOf("/") + 1,
    str.lastIndexOf("/") + 1,
    // str.lastIndexOf(".")
  );
  return clean_string;
}

// function to check if two arrays have elements in same order
function areEqual(array1, array2) {
  if (array1.length === array2.length) {
    return array1.every((element, index) => {
      if (element === array2[index]) {
        return true;
      }

      return false;
    });
  }

  return false;
}

function getRandomTrainStimuli(arr) {
  // Check if the array is empty
  if (arr.length === 0) {
    return undefined; // Return undefined if the array is empty
  }
  
  // Generate a random index within the valid range
  const randomIndex = Math.floor(Math.random() * arr.length);
  
  // Access the element at the random index and return it
  return arr[randomIndex];
}

function getRandomElementArray(originalArray) {
  if (originalArray.length === 0) {
    return [];
  }

  const randomIndex = Math.floor(Math.random() * originalArray.length);
  const randomElement = originalArray[randomIndex];
  
  const newArray = new Array(originalArray.length).fill(randomElement);
  return newArray;
}

function getRandomElementArray2(originalArray) {
  if (originalArray.length === 0) {
    return [];
  }

  const halfLength = Math.floor(originalArray.length / 2);

  const randomIndex1 = Math.floor(Math.random() * originalArray.length);
  let randomIndex2 = Math.floor(Math.random() * originalArray.length);
  while (randomIndex2 === randomIndex1) {
    randomIndex2 = Math.floor(Math.random() * originalArray.length);
  }

  const randomElement1 = originalArray[randomIndex1];
  const array1 = new Array(halfLength).fill(randomElement1);
  const randomElement2 = originalArray[randomIndex2];
  const array2 = new Array(halfLength).fill(randomElement2);

  const newArray = array1.concat(array2);
  return newArray;
}

// feedback to create array of feedback/no feedback trials
function trajBuilder(array1, array2, finalTrials){
  let arrTraj = [] // counter for iArrayTraj
  var iArrayTraj = (Math.random()>0.5)+1;
  // console.log("Choose array: ", iArrayTraj)

  let blockArray = [];

  // trials arrays
  var trajectory = array1.slice(0); // ie. probabilityTmpWinInc;
  var noTrajectory = array2.slice(0); // no feedback trials

  for (var i = 0; i < finalTrials; i++){

    if (iArrayTraj == 1 ){ // trajectory == array1

      if (trajectory.length != 0){
        blockArray.push(trajectory.shift());  // get first element + push to array
      } else {
        blockArray.push(noTrajectory.shift());
      }

      iArrayTraj = (Math.random()>0.5)+1;
      // console.log("Choose array: ", iArrayTraj)

    } else { // no feedback == array2

      if (noTrajectory.length != 0){
        // blockArray.push(probabilityNoFeedback.shift());
        var x = blockArray.length;
        // console.log("I", x)

        // especially for noFeedback-array.lenght < feedback.length avoid twice in a row
        if (blockArray[x-1]==2){
          if (trajectory.length != 0){
            blockArray.push(trajectory.shift());  // get first element + push to array
          } else {
            blockArray.push(noTrajectory.shift());
          }
        } else {
          blockArray.push(noTrajectory.shift());
        }

      } else {
        blockArray.push(trajectory.shift());
      }

      iArrayTraj = (Math.random()>0.5)+1;
    }
  }
  return blockArray
}

// create feedback array with strings
function feedBuilder(array1, dict){
  let feedbackTimeline = [];

  for (var i = 0; i < array1.length; i++){
    var trajItem = dict[array1[i]];
    feedbackTimeline.push(trajItem)
  }

  return feedbackTimeline
}

function findPosNegIdx(array){
  let indices = []
  // positive indeces
  let positives = [];
  const pos = 1;
  positives = arrayIndicesMiddle(pos, array);
  indices.push(positives)
  // console.log("POS: ", positives)

  // negative indeces
  let negatives = [];
  const neg = 0;
  negatives = arrayIndicesMiddle(neg, array);
  indices.push(negatives)
  // console.log("NEG: ", negatives)

  return indices.flat()
}

function nextItem(currentItem, array) { //!
    i = currentItem + 1; // increase i by one
    // console.log("I", i)
    // i = i % array.length; // if we've gone too high, start from `0` again
    // console.log("I 2", i)
    return i; //return arr[i]; // give us back the item of where we are now
}

function prevItem(currentItem, array) {
    if (currentItem === 0) { // i would become 0
        i = array.length; // so put it at the other end of the array
    }
    i = currentItem - 1; // decrease by one
    return i;
}


// get indices of whatever element + get middle values
// NOTE:hardcoded for 3 values (middle, prev and next to middle)
function arrayIndicesMiddle(element, array){
  let allIndices = [];
  let indices = [];
  let idx = array.indexOf(element);
  var middle = 0;

  while (idx !== -1) {
    allIndices.push(idx);
    idx = array.indexOf(element, idx + 1);
  }

  // take middle index
  if (allIndices.length % 2 == 0){ //even
    // let middle = indices[Math.floor(array.length / 2)];// get value
    middle = Math.floor(allIndices.length / 2); // get index
    // console.log("Middle: ", middle)
  } else { // odd
    middle = Math.floor((allIndices.length - 1) / 2);
    // console.log("Middle: ", middle)
  }

  // array of middle values
  indices = [ allIndices[middle], allIndices[nextItem(middle, allIndices)],allIndices[prevItem(middle, allIndices)]]

  return indices
}

function arrayIndicesMiddleHIGH(element, array){
  let allIndices = [];
  let indices = [];
  let idx = array.indexOf(element);
  var middle = 0;

  while (idx !== -1) {
    allIndices.push(idx);
    idx = array.indexOf(element, idx + 1);
  }

  // take middle index
  if (allIndices.length % 2 == 0){ //even
    // let middle = indices[Math.floor(array.length / 2)];// get value
    middle = Math.floor(allIndices.length / 2); // get index
    // console.log("Middle: ", middle)
  } else { // odd
    middle = Math.floor((allIndices.length - 1) / 2);
    // console.log("Middle: ", middle)
  }

  // array of middle values
  indices = [
    allIndices[middle],
    allIndices[nextItem(middle, allIndices)],
    allIndices[prevItem(middle, allIndices)],
    allIndices[prevItem(middle, allIndices)-2],
  ]

  return indices
}

// all indices of feedback trials
function arrayIndices(element, array){
  let allIndices = [];
  let idx = array.indexOf(element);
  var middle = 0;

  while (idx !== -1) {
    allIndices.push(idx);
    idx = array.indexOf(element, idx + 1);
  }

  return allIndices
}

function confidenceIndex(feedbackArray, trajectoryArray){
  // find all feedback trial indeces
  var feedIndices = arrayIndices("feedback", feedbackArray)
  // console.log("Indices of all feedback: ", feedIndices)

  // get middle positive and negative indexes
  let idx = findPosNegIdx(trajectoryArray);
  // console.log("FINAL idx +: ", idx)

  // get after +/- feedback trial that is another feedback trial (as per Bastien requirement)
  let arr = [];
  idx.forEach((element) => {arr.push(getNextHighestIndex(feedIndices, element))})
  // highIdx = highIdx.map(function(val){return ++val;})
  // console.log("FINAL after: ", arr)
  return arr
}

function getNextHighestIndex(arr, value) {
    var i = arr.length;
    while (arr[--i] > value);
    return arr[++i];
    // return ++i;
}

function countOnes(array) { // function to count +ve feedback (even with other number)
  return array.reduce((count, num) => count + (num === 1 ? 1 : 0), 0);
}

// function paymentPerPoint(trajectory1, trajectory2, trajectory3, randomTrials, baseRate, bonus) {
function paymentPerPoint(trajectory1, trajectory2, randomTrials, baseRate, bonus) {
    // let baseRate = 3; // Base rate per participant
    // let bonus = 1.50; // Bonus per participant
    // const payout = 4.50; // Total budget per participant
    let totPay = baseRate + bonus; 
  
    // calculate points per trajectory
    const totalTrajectory1Points = countOnes(trajectory1); // hihg
    const totalTrajectory2Points = countOnes(trajectory2);; //inc 
    // const totalTrajectory3Points = countOnes(trajectory3);; // dec
    const totalRandomPoints = (randomTrials / 2) * trajType; // Each 2 represents 1 additional point
  
    const sessionPoints = totalTrajectory1Points + totalTrajectory2Points + totalRandomPoints;
    // console.log("Session point", sessionPoints)
    let totalPoints = (sessionPoints * nEnvironment) * nRlSession;
    // console.log(totalPoints)
    const paymentWithoutBonus = (totPay - bonus) / totalPoints;
    // console.log(paymentWithoutBonus)
    // const paymentPerPoint = paymentWithoutBonus + (bonus / totalPoints);
    // console.log(paymentPerPoint)
  
    return [paymentWithoutBonus, totalPoints]; //paymentPerPoint;
  }


  function getRandomNonConsecutiveIndexes(nrlTrial, attentionTrials) {
    if (attentionTrials >= nrlTrial) {
      throw new Error("Attention trials should be less than the total number of trials.");
    }
  
    // Generate an array of consecutive indexes from 0 to nrlTrial-1
    const consecutiveIndexes = Array.from({ length: nrlTrial }, (_, index) => index);
  
    // Shuffle the consecutive indexes randomly
    for (let i = nrlTrial - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      [consecutiveIndexes[i], consecutiveIndexes[randomIndex]] = [consecutiveIndexes[randomIndex], consecutiveIndexes[i]];
    }
  
    // Take the first 'attentionTrials' indexes from the shuffled array
    const randomIndexes = consecutiveIndexes.slice(0, attentionTrials);
  
    return randomIndexes;
  }
  
  // random attention trial
  function returnRandomTrial(variable1, variable2) {
    // Generate a random number between 0 and 1
    const randomValue = (Math.random()>0.5)+1; 
  
    // If randomValue is less than 0.5, return variable1; otherwise, return variable2
    if (randomValue == 1) {
      return variable1;
    } else {
      return variable2;
    }
  }



function findSmallestAndLargestFigures(icon, figure_data) {
  // Initialize variables to store the smallest and largest figures
  let smallestFigure = null;
  let largestFigure = null;
  let smallestSize = Infinity;
  let largestSize = 0;

  // console.log("find icoon", icon)

  // Extract file names from icon vector (removing the directory path)
  // Iterate through the extracted file names
  for (let i = 0; i < icon.length; i++) {
    var filepath = icon[i];
    var fileName = filepath.split('/').pop()
    var figure = figure_data[fileName];
    if (figure) {
      var size = figure.color_gradient * figure.orientation;
      if (size < smallestSize) {
        smallestSize = size;
        smallestFigure = filepath;

      }
      if (size > largestSize) {
        largestSize = size;
        largestFigure = filepath;
      }
    }
  }

  // Return an object containing the smallest and largest figures
  return [smallestFigure, largestFigure]
  // var output = [];
  // var halfLength = icon.length / 2;
  // for (let i = 0; i < halfLength; i++) {
  //     output.push(smallestFigure);
  // }
  // for (let i = halfLength; i < icon.length; i++) {
  //     output.push(largestFigure);
  // }

  // return output
}

function makeHighVector(icon, figures){
  var output = [];
  var halfLength = icon.length / 2;

  smallestFigure = figures[0];
  largestFigure = figures[1];
  for (let i = 0; i < halfLength; i++) {
      output.push(smallestFigure);
  }
  for (let i = halfLength; i < icon.length; i++) {
      output.push(largestFigure);
  }
  

  return output
}


function cleanVectorAndFilterJSON(vector, jsonData) {
  // Clean the strings in the vector
  const cleanedVector = vector.map(filepath => {
    const fileName = filepath.split('/').pop();
    return fileName;
  });
  // const cleanedVector = vector;
  // console.log(cleanedVector)

  // Filter the JSON based on the cleaned vector
  const filteredJSON = {};
  for (const key of cleanedVector) {
    if (jsonData.hasOwnProperty(key)) {
      filteredJSON[key] = jsonData[key];
    }
  }

  return filteredJSON;
} // outcome: get relevant subset of dictionary figData


function getTargetOption(figure_data){
  // Extract all keys from the dictionary object
  const key_options = Object.keys(figure_data);

// Pick a random key from the array of keys
  const target_option = key_options[Math.floor(Math.random() * key_options.length)];
  // console.log("Selected Target Option:", target_option);
  return target_option;

}

function getPointsFromTarget(figure_data, target_option, trajectory_dimensions) { // normal
  // Target figure data
  const target_figure = figure_data[target_option];
  // console.log("Target fig: ", target_figure)

  // Create constants for distance formula to select relevant dimensions)
  c_color = trajectory_dimensions[0]
  c_orient = trajectory_dimensions[1]
  c_wave = trajectory_dimensions[2]

  // Calculate distances and store them in a dictionary
  const distances_old = {};

  for (const filename in figure_data) {
    // console.log("pic: ", filename)
    const data = figure_data[filename];
    
    // distances 3d
    const distance = Math.sqrt(
      c_color*Math.pow(data.color - target_figure.color, 2) +
      c_orient*Math.pow(data.orientation - target_figure.orientation, 2) +
      c_wave*Math.pow(data.wavelength - target_figure.wavelength, 2) 
      );
    // console.log("distance: ", distance)
    distances_old[filename] = parseFloat(distance.toFixed(2));

  }
  // console.log("Dist: ", distances_old)

  const distances = getRank(distances_old)
  // console.log("Get rank", distances) 

  // Find the maximum distance
  // const max_distance = Math.max(...Object.values(distances)); // rank
  const max_distance = Math.max(...Object.values(distances_old));
  // console.log("Max distance", max_distance)

  // // Assign points based on proportion to the maximum distance
  const points = {};

  for (const filename in distances_old) { // with normal distances
    // console.log(filename)
    const distance = distances_old[filename];
    const normalized_distance = 100 - (distance / max_distance) * 100; 
    // console.log("normalised dist/ points", normalized_distance)
    points[filename] = normalized_distance;
  }

  // Create the final output dictionary
  const final_output = {};

  for (const filename in figure_data) {
    // const data = figure_data[filename];
    final_output[filename] = {
      distance_from_target: distances_old[filename],
      rank: distances[filename],
      points: Math.round(points[filename])
    }
  }

  // Sort the final_output dictionary by points (descending order)
  const sorted_final_output = Object.fromEntries(
    Object.entries(final_output).sort((a, b) => b[1].points - a[1].points)
  );

  // console.log(sorted_final_output)

  // Print the results
  console.log("Final Output (Ordered by Points):");
  for (const [filename, data] of Object.entries(sorted_final_output)) {
    // console.log(`Figure: ${filename}, Distance: ${data.distance_from_target.toFixed(2)}, Rank: ${data.rank}, Points: ${data.points.toFixed(2)}`);
  }

  // console.log(final_output)
  return final_output

}


function getRank(distances){
      // Convert the distances object to an array of objects for easier sorting
  const distancesArray = Object.entries(distances).map(([figure, distance]) => ({ figure, distance }));

  // Sort the array based on distance in ascending order
  distancesArray.sort((a, b) => a.distance - b.distance);

  // Create the distances_rank dictionary
  const distances_rank = {};
  for (let i = 0; i < distancesArray.length; i++) {
  distances_rank[distancesArray[i].figure] = i + 1;
  }

  // console.log(distances_rank);
  return distances_rank
}


//// confidence and attention trial
Set.difference = function(s1, s2) {
  if (!s1 instanceof Set || !s2 instanceof Set) {
     console.log("The given objects are not of type Set");
     return null;
  }
  let newSet = new Set();
  s1.forEach(elem => newSet.add(elem));
  s2.forEach(elem => newSet.delete(elem));
  return newSet;
}


// Function to choose non-consecutive increasing values with variance
function chooseNonConsecutiveIncreasingValuesWithVariance(N, numToChoose) {
  if (N <= numToChoose) {
    // console.log()
    return Array.from({ length: N }, (_, i) => i);
  }

  var result;
  var usedValues = new Set();
  var attempts = 0;

  while (!result && attempts < 10) {
    const availableIndices = Array.from({ length: N }, (_, i) => i);
    var tempResult = [];

    while (tempResult.length < numToChoose) {
      const filteredIndices = availableIndices.filter(
        idx => !usedValues.has(idx) && !isConsecutiveToExistingValue(idx, tempResult)
      );

      if (filteredIndices.length === 0) {
        break;
      }

      const randomIndex = filteredIndices[Math.floor(Math.random() * filteredIndices.length)];

      tempResult.push(randomIndex);
      usedValues.add(randomIndex);
    }

    if (tempResult.length === numToChoose) {
      result = tempResult;
    } else {
      attempts++;
      usedValues.clear();
    }
  }

  return result;
}


// Function to check if a value is consecutive to any existing value in the array
function isConsecutiveToExistingValue(value, array) {
  for (const existingValue of array) {
    if (Math.abs(value - existingValue) === 1) {
      return true;
    }
  }
  return false;
}

// Function to choose non-consecutive increasing indices excluding exclusions
function chooseNonConsecutiveIncreasingIndicesExcluding(N, numToChoose, exclusions) {
  if (N <= numToChoose) {
    return Array.from({ length: N }, (_, i) => i);
  }
  
  var indices =  Array.from({ length: N }, (_, i) => i);
  var poss = Set.difference(new Set(indices), new Set(exclusions))
  poss = shuffle(Array.from(poss));
  posix = 0;
  // console.log("POss: ", poss);
  
  const result = [];
      
  while (result.length < numToChoose) {
  
    let nextIndex;
      
    do {
      nextIndex = poss[posix];

      posix++
    } while (isConsecutiveToExistingValue(nextIndex, result)){
      result.push(nextIndex);
      }
    
  }

  return result;
};


function generateRandomId() {
  // Generate a random number and convert it to a string
  const randomId = Math.random().toString(36).substring(2);

  return randomId;
}


function formatDimensions(trajDimensions) {
  // Define an array with the names of dimensions in the same order as trajDimensions
  // const dimensionNames = ['colour', 'orientation', 'texture']; //   
  // const dimensionNames = ['couleur', 'orientation', 'texture']; 
  let dimensionNames = ['COULEUR', 'ORIENTATION', 'TEXTURE']
  // Filter and map the dimension names based on whether they're present (value is 1)
  const presentDimensions = trajDimensions.map((value, index) => value === 1 ? dimensionNames[index] : null).filter(name => name !== null);
  // Join the names of present dimensions with " + " to create the final string
  // return presentDimensions.join(' + ');
  return presentDimensions.join(' et ');
}


function instructionGrid(trajDimensions){
  let dimensionNames = ['COULEUR', 'ORIENTATION', 'TEXTURE']
  let message = `<p style= "font-size:25px">Choisissez une forme en utilisant seulement <strong><br>` + 
        formatDimensions(trajDimensions)+ ".</strong>";

  if (trajDimensions.includes(0)){
    let ignoreDimensions = trajDimensions.map((value, index) => value === 0 ? dimensionNames[index] : null).filter(name => name !== null);
    ignoreDimensions = ignoreDimensions.join(' et '); 
    message += `<br>Vous pouvez ignorer ${ignoreDimensions}</p>`;

    // console.log(message)
  }

  return message
        

}

//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
// functions change backgorund color
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

function set_html_border() {
  // document.body.style.backgroundColor = "#0000FF" // works
  document.body.style.boxSizing = "border-box";
  document.body.style.border= `solid ${squareColor}`;
  document.body.style.borderWidth= "50px";
}

function set_html_NoBorder() {
  document.body.style.border= `none`;
}

function set_html_border_freeTrial() {
 document.body.style.boxSizing = "border-box";
 document.body.style.border= `solid orange`;
 document.body.style.borderWidth= "10px";
}

function set_html_border_forcedTrial() {
 document.body.style.boxSizing = "border-box";
 document.body.style.border= `solid #6BCB77`;
 document.body.style.borderWidth= "10px";
}


function set_html_border_preference(squareColor) {
  // document.body.style.backgroundColor = "#0000FF" // works
  document.body.style.boxSizing = "border-box";
  document.body.style.border= `solid ${squareColor}`;
  document.body.style.borderWidth= "50px";
}


function generateChoices(gameNum, gameDim) {
  const choices = [];
  gameNum = gameNum.map(num => num + 1);

  for (let i = 0; i < gameNum.length; i++) {
    const gameDescription = `Jeu ${gameNum[i]}: ${gameDim[i]}`;//`Game ${gameNum[i]}: n\\${gameDim[i]}`;
    choices.push(gameDescription);
  }

  return choices;
}

function generatePairs(choices) {
  let pairs = [];
  for (let i = 0; i < choices.length; i++) {
    for (let j = i + 1; j < choices.length; j++) {
      pairs.push([choices[i], choices[j]]);
    }
  }
  return pairs;
}


// Function to get a random number between 0 and 100 that is not in the latestFeedback array
function getRandomUniqueNumber(array) {
  let randomNumber;
  do {
    randomNumber = Math.floor(Math.random() * 101); // Generate a number between 0 and 100
  } while (array.includes(randomNumber)); // Check if the number is in the array
  return randomNumber;
}

// function for confidence indeces
function getConfTrials() {
  // Initialize vector with 15 zeros
  let vector = new Array(15).fill(0);

  // Define the sections (index ranges)
  // let sections = [
  //   [3, 4, 5],    // Section 1
  //   [6, 7, 8],    // Section 2
  //   [9, 10, 11],  // Section 3
  //   [12, 13]      // Section 4
  // ];
  let sections = [
    [2, 3, 4],    // Section 1
    [5, 6, 7],    // Section 2
    [8, 9, 10],  // Section 3
    [11, 12, 13] // Section 4
  ];

  let previousOneIndex = -2;  // To track the previous index with a 1

  // Loop through each section and place a 1 in a non-consecutive position
  sections.forEach(section => {
    // Filter the positions to avoid consecutive placement
    let validPositions = section.filter(pos => Math.abs(pos - previousOneIndex) > 1);

    // Randomly select one of the valid positions
    let randomIndex = Math.floor(Math.random() * validPositions.length);
    let selectedPosition = validPositions[randomIndex];

    // Place a 1 at the selected position
    vector[selectedPosition] = 1;

    // Update the previousOneIndex
    previousOneIndex = selectedPosition;
  });

  return vector;
}

// from distancePoints get figure name by value
function findKeyByPoints(dictionary, pointsValue) {
  for (const key in dictionary) {
    if (dictionary[key].points === pointsValue) {
      return key;
    }
  }
  return null; // Return null if no matching entry is found
}

