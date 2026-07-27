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


jsPsych.plugins['html-button-response-image-8x8-noResp'] = (function() {
    var plugin = {};
  
    plugin.info = {
      name: 'html-button-response-image-8x8-noResp',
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
          default: '<img src="%choice%" style="width: 80px; height: 80px;">',
        //   default: '<img src="%choice%" style="width: 100px; height: 100px;">',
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
      html += '<div id="jspsych-html-button-response-image-btngroup" style="display: grid; grid-template-columns: repeat(8, 1fr); gap:0px;">';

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
  
