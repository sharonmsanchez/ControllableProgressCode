// /**
//  * jspsych-html-button-response-image
//  * a jspsych plugin 4x4 button grid with clickable images
//  * (adapted from jspsych-html-button-response)
//  *
//  * Sharon Sanchez
//  *
//  * documentation: docs.jspsych.org
//  *
//  */

// jsPsych.plugins['html-button-response-image-4x4-noResp'] = (function() {
//   var plugin = {};

//   plugin.info = {
//     name: 'html-button-response-image-4x4-noResp',
//     description: '',
//     parameters: {
//       stimulus: {
//         type: jsPsych.plugins.parameterType.HTML_STRING,
//         pretty_name: 'Stimulus',
//         default: undefined,
//         description: 'The HTML string to be displayed.'
//       },
//       choices: {
//         type: jsPsych.plugins.parameterType.STRING,
//         pretty_name: 'Choices',
//         default: [],
//         array: true,
//         description: 'The images to be displayed as buttons.'
//       },
//       button_html: {
//         type: jsPsych.plugins.parameterType.STRING,
//         pretty_name: 'Button HTML',
//         // default: '<img src="%choice%" style="width: 100px; height: 100px; border: 2px solid black;">',
//         default: '<img src="%choice%" style="width: 100px; height: 100px;">',
//         description: 'The HTML code defining the appearance of the buttons. Use "%choice%" to represent the image URL.'
//       },
//       trial_duration: {
//         type: jsPsych.plugins.parameterType.INT,
//         pretty_name: 'Trial duration',
//         default: null,
//         description: 'How long to show the trial.'
//       },
//     }
//   };

//   plugin.trial = function(display_element, trial) {
//     var html = '<div id="jspsych-html-button-response-image-stimulus">' + trial.stimulus + '</div>';
//     html += '<div id="jspsych-html-button-response-image-btngroup" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">';

//     for (var i = 0; i < trial.choices.length; i++) {
//       var choice = trial.choices[i];
//       var choice_html = trial.button_html.replace('%choice%', choice);
//       // html += '<div class="jspsych-html-button-response-image-button">';
//       html += '<div class="jspsych-html-button-response-image-button" style="border:2px solid black;">';
//       html += choice_html;
//       html += '</div>';
//     }

//     html += '</div>';

//     display_element.innerHTML = html;

//     // start time
//     var start_time = performance.now();

//     var end_trial = function(choice) {
//       display_element.innerHTML = '';
//       jsPsych.finishTrial({ choice: choice });
//     };

//     display_element.querySelectorAll('.jspsych-html-button-response-image-button').forEach(function(element) {
//         element.addEventListener('click', function(e) {

//             var choice = e.currentTarget.querySelector('img').src;
//             choice = cleanOptionString(choice)
      
//             // measure rt
//             var end_time = performance.now();
//             var rt = end_time - start_time;
//             console.log("Response time", rt)
//             // var choice_position = null;
//             var option_order = trial.choices.map(cleanOptionString);
      
//             var question_data =  {
//                 choice: choice,
//                 position: option_order.indexOf(choice), 
//               }
      
//               var trial_data = {
//                 responses: question_data,
//                 rt: rt,
//                 option_order: option_order
//               };
//               jsPsych.finishTrial(trial_data);
//             });
//           });

//     // end trial if time limit is set
//     if (trial.trial_duration !== null) {
//       jsPsych.pluginAPI.setTimeout(function() {
//         end_trial();
//       }, trial.trial_duration);
//     }
//   };

//   return plugin;
// })();


// function cleanOptionString(str){
//   let clean_string =  str.substring(
//     // str.indexOf("/") + 1,
//     str.lastIndexOf("/") + 1,
//     str.lastIndexOf(".")
//   );
//   return clean_string;
// }

jsPsych.plugins['html-button-response-image-4x4-noResp'] = (function() {
    var plugin = {};
  
    plugin.info = {
      name: 'html-button-response-image-4x4-noResp',
      description: '',
      parameters: {
        stimulus: {
          type: jsPsych.plugins.parameterType.HTML_STRING,
          pretty_name: 'Stimulus',
          default: undefined,
          description: 'The HTML string to be displayed.'
        },
        choices: {
          type: jsPsych.plugins.parameterType.STRING,
          pretty_name: 'Choices',
          default: [],
          array: true,
          description: 'The images to be displayed as buttons.'
        },
        button_html: {
          type: jsPsych.plugins.parameterType.STRING,
          pretty_name: 'Button HTML',
          default: '<img src="%choice%" style="width: 100px; height: 100px;">',
          description: 'The HTML code defining the appearance of the buttons. Use "%choice%" to represent the image URL.'
        },
        trial_duration: {
          type: jsPsych.plugins.parameterType.INT,
          pretty_name: 'Trial duration',
          default: null,
          description: 'How long to show the trial.'
        },
      }
    };
  
    plugin.trial = function(display_element, trial) {
      var html = '<div id="jspsych-html-button-response-image-stimulus">' + trial.stimulus + '</div>';
      // html += '<div id="jspsych-html-button-response-image-btngroup" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;">';
      
      // 6x4 grid
      html += '<div id="jspsych-html-button-response-image-btngroup" style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px;">';

      for (var i = 0; i < trial.choices.length; i++) {
        var choice = trial.choices[i];
        var choice_html = trial.button_html.replace('%choice%', choice);
        html += '<div class="jspsych-html-button-response-image-button" style="border:2px solid black;">';
        html += choice_html;
        html += '</div>';
      }
  
      html += '</div>';
  
      display_element.innerHTML = html;
  

      var end_trial = function() {
        display_element.innerHTML = '';
        var option_order = trial.choices.map(cleanOptionString);
        var trial_data = {
            responses: null,
            rt: null,
            option_order: option_order
          };

        // jsPsych.finishTrial({ choice: choice });
        jsPsych.finishTrial({ trial_data});
      };
  
      // end trial if time limit is set
      if (trial.trial_duration !== null) {
        jsPsych.pluginAPI.setTimeout(function() {
          end_trial();
        }, trial.trial_duration);
      }
    };
  
    return plugin;
  })();
  
