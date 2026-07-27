/**
 * jspsych-html-button-response-image-forced
 * a jspsych plugin 3x3 button grid with forced selection
 * (adapted from jspsych-html-button-response)
 *
 * Sharon Sanchez
 *
 * documentation: docs.jspsych.org
 *
 */


jsPsych.plugins['html-button-response-image-forced'] = (function() {
  var plugin = {};

  plugin.info = {
    name: 'html-button-response-image-forced',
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
      forced_choice: {
        type: jsPsych.plugins.parameterType.STRING,
        pretty_name: 'Forced Choice',
        default: undefined,
        description: 'The image URL of the forced choice.'
      },
      button_html: {
        type: jsPsych.plugins.parameterType.STRING,
        pretty_name: 'Button HTML',
        default: '<img src="%choice%" style="width: 100px; height: 100px; border: 2px solid black;">',
        description: 'The HTML code defining the appearance of the buttons. Use "%choice%" to represent the image URL.'
      }
    }
  };

  plugin.trial = function(display_element, trial) {
    var html = '<div id="jspsych-html-button-response-image-forced-stimulus">' + trial.stimulus + '</div>';
    html += '<div id="jspsych-html-button-response-image-forced-btngroup" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">';

    for (var i = 0; i < trial.choices.length; i++) {
      var choice = trial.choices[i];
      var is_forced_choice = choice === trial.forced_choice;

      var choice_html = trial.button_html.replace('%choice%', choice);
      html += '<div class="jspsych-html-button-response-image-forced-button" ' + (is_forced_choice ? 'data-forced-choice="true"' : '') + '>';
      html += choice_html;
      html += '</div>';
    }

    html += '</div>';

    display_element.innerHTML = html;

    // Disable all buttons except the forced choice
    display_element.querySelectorAll('.jspsych-html-button-response-image-forced-button').forEach(function(element) {
      var is_forced_choice = element.dataset.forcedChoice === "true";
      element.querySelector('img').style.border = is_forced_choice ? '2px solid red' : '2px solid black';
      element.style.pointerEvents = is_forced_choice ? 'auto' : 'none';
    });

    var end_trial = function(choice) {
      display_element.innerHTML = '';
      jsPsych.finishTrial({ choice: choice });
    };

    display_element.querySelectorAll('.jspsych-html-button-response-image-forced-button').forEach(function(element) {
      element.addEventListener('click', function(e) {
        var is_forced_choice = e.currentTarget.dataset.forcedChoice === "true";
        if (is_forced_choice) {
          var choice = e.currentTarget.querySelector('img').src;
          end_trial(choice);
        }
      });
    });
  };

  return plugin;
})();

