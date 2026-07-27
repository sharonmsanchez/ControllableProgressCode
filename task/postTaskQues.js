//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%% POST TASK QUESTIONNAIRES %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
//%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

var instActivity = "<p id='instTxt'>In the following part, you will be shown different activities, for example 'listening to music'.<br>"+
"Please indicate:<br>"+
"how often you do this activity<br>"+
"and how you feel during this activity.<br></p>"+
// "you will be likely to see information (or pehaps no information)<br>"+
"<p id ='instTxt'>Press 'Space bar' key to continue</p>"+
"<img id='instPict'  src='/spacebar.jpg' alt='Landscape' width='300' height='70' >";

var instActivityTask = {
  type: "html-keyboard-response",
  stimulus: instActivity,
  choices: ' ',
  on_finish: function(data) {
    data.test_part = 'instActivity';
    data.instActivityRT = jsPsych.data.get().last(1).values()[0].rt;
    var InstlistActivityTimeTmp = jsPsych.data.get().filter({
      test_part: 'instActivity'
    }).last(1).select('time_elapsed').values;
    var InstlistActivityRT = jsPsych.data.get().filter({
      test_part: 'instActivity'
    }).last(1).select('instActivityRT').values;
    data.gettimeInstActivity = InstlistActivityTimeTmp[0] - InstlistActivityRT[0];
  },
};

//**************************************************************************/
//*************ACTIVITY QUESTIONNAIRE*******************/
//*************************************************************************/
var activityFrequency = {
  type: 'html-slider-response',
  stimulus: function() {
    html = 'How often do you engage in this acivity<br><br><br><br><strong>' + lActivity[activityTrialNb] + '</strong><br><br>';
    return html
  },
  labels: ["Never", "A few times a year", "Once a month", "Once a week", "A few times a week", "Once a day", "A few times a day", "Many times a day"],
  min: 1,
  max: 8,
  start: 5,
  response_ends_trial: true,
  slider_width: 800,
  on_finish: function(data) {
    data.test_part = 'activity';
    data.activityFreqBlock = jsPsych.data.get().last(3).values()[0].test_part;
    data.activityFreq = data.response;
    data.activityFreqRT = data.rt;
  }
};

var activityHappy = {
  type: 'html-slider-response',
  stimulus: function() {
    html = 'How happy do you feel during the following activity?<br> (Click directly on the "continue" button if you never do this activity)<br><br><br><strong>' + lActivity[activityTrialNb] + '</strong><br><br>';
    return html
  },
  labels: ['Very unhappy', 'Very happy'],
  min: 0,
  max: 100,
  start: 50,
  response_ends_trial: true,
  slider_width: 800,
  on_finish: function(data) {
    data.test_part = 'activity';
    data.activityHappy = data.response;
    data.activityHappyRT = data.rt;
    var activityTimeTmp = jsPsych.data.get().filter({
      test_part: 'activity'
    }).last(2).select('time_elapsed').values;
    var activityRT = [jsPsych.data.get().filter({
      test_part: 'activity'
    }).last(2).select('activityFreqRT').values, jsPsych.data.get().filter({
      test_part: 'activity'
    }).last(2).select('activityHappyRT').values];
    data.gettimeActivityFreq = activityTimeTmp[0] - activityRT[0];
    data.gettimeActivityHappy = activityTimeTmp[1] - activityRT[1];
    var activityTaskData = db.collection("users").doc(uid).collection("taskData").doc("activity");
    activityTrialNb = activityTrialNb + 1;
  }
};


