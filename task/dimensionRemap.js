// ================================================================
// dimensionRemap.js
// Utility functions for remapping active dimensions between HA → LA
// while preserving the exact score trajectory.
//
// Logic: Since all 3 dimensions use the same 4 levels (0–3) and
// scoring uses unweighted Euclidean distance, swapping which
// physical dimension plays which "role" preserves all distances
// (and therefore all scores) exactly.
// ================================================================

// Persistent state for the current game's dimension mapping
// (set once at trial 0, used on every trial within that game)
var currentDimMapping = {};

/**
 * Given the HA active dimensions, return a new dimension config
 * with the same number of active dims but in DIFFERENT positions.
 *
 * @param {Array} oldDims - e.g. [1, 0, 0]
 * @returns {Array} newDims - e.g. [0, 1, 0] or [0, 0, 1]
 */
function getNewDimensions(oldDims) {
  var activeCount = oldDims.reduce(function(sum, v) { return sum + v; }, 0);

  // For 3D (all active), dimensions stay [1,1,1] — we permute roles instead
  if (activeCount === 3) {
    return [1, 1, 1];
  }

  // Enumerate all configs with the same number of active dims
  var allConfigs = [];
  for (var a = 0; a <= 1; a++) {
    for (var b = 0; b <= 1; b++) {
      for (var c = 0; c <= 1; c++) {
        if (a + b + c === activeCount) {
          allConfigs.push([a, b, c]);
        }
      }
    }
  }

  // Remove the original config
  allConfigs = allConfigs.filter(function(cfg) {
    return !(cfg[0] === oldDims[0] && cfg[1] === oldDims[1] && cfg[2] === oldDims[2]);
  });

  // Pick one at random
  return allConfigs[Math.floor(Math.random() * allConfigs.length)];
}


/**
 * Build a mapping from old active dim indices → new active dim indices.
 * For 3D, ensures the mapping is NOT the identity permutation.
 *
 * @param {Array} oldDims - e.g. [1, 0, 0]
 * @param {Array} newDims - e.g. [0, 1, 0]
 * @returns {Object} mapping - e.g. { "0": 1 }
 */
function getDimensionMapping(oldDims, newDims) {
  var oldActive = [];
  var newActive = [];
  for (var i = 0; i < 3; i++) {
    if (oldDims[i] === 1) oldActive.push(i);
    if (newDims[i] === 1) newActive.push(i);
  }

  var shuffledNew = newActive.slice();

  if (oldActive.length === 3) {
    // For 3D: ensure we get a non-identity permutation
    var isIdentity = true;
    while (isIdentity) {
      shuffledNew = shuffle(shuffledNew.slice());
      isIdentity = true;
      for (var j = 0; j < oldActive.length; j++) {
        if (shuffledNew[j] !== oldActive[j]) {
          isIdentity = false;
          break;
        }
      }
    }
  } else {
    // For 1D/2D: the new positions are already different from old,
    // but we shuffle anyway to randomise which old dim maps to which new dim
    shuffledNew = shuffle(shuffledNew.slice());
  }

  var mapping = {};
  for (var k = 0; k < oldActive.length; k++) {
    mapping[oldActive[k]] = shuffledNew[k];
  }
  return mapping;
}


/**
 * Parse the 3 dimension values from a stimulus filename.
 * e.g. "oval_S8-5_0_1_0.png" → [0, 1, 0]
 *
 * @param {string} filename
 * @returns {Array|null} [color, orientation, wavelength] indices
 */
function parseDimValues(filename) {
  var match = filename.match(/_(\d+)_(\d+)_(\d+)\.png$/);
  if (match) {
    return [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
  }
  // Try without .png (in case extension was stripped)
  match = filename.match(/_(\d+)_(\d+)_(\d+)$/);
  if (match) {
    return [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
  }
  console.error("Could not parse dimension values from: " + filename);
  return null;
}


/**
 * Remap one stimulus's dimension values from old active dims to new active dims.
 * Active dim values are transferred via the mapping; inactive dims get random values.
 *
 * @param {Array} oldValues - [color, orient, wave] of the original stimulus
 * @param {Object} mapping  - e.g. { "0": 1 } (oldDimIndex → newDimIndex)
 * @param {Array} newDims   - e.g. [0, 1, 0]
 * @returns {Array} newValues - [color, orient, wave] for the remapped stimulus
 */
function remapDimValues(oldValues, mapping, newDims) {
  // Start with random values for all dims (these will be used for inactive dims)
  var newValues = [
    Math.floor(Math.random() * 4),
    Math.floor(Math.random() * 4),
    Math.floor(Math.random() * 4)
  ];

  // Overwrite active dims with the remapped values
  for (var oldDim in mapping) {
    if (mapping.hasOwnProperty(oldDim)) {
      var newDim = mapping[oldDim];
      newValues[newDim] = oldValues[parseInt(oldDim)];
    }
  }

  return newValues;
}


/**
 * Find a stimulus in the LA grid (figData_s) whose active-dimension values
 * match the required values. Returns a random match from all candidates.
 *
 * @param {Object} figData_s     - filtered figure data for current icon set
 * @param {Array}  requiredValues - [color, orient, wave] (only active dims matter)
 * @param {Array}  activeDims     - [0/1, 0/1, 0/1]
 * @returns {string|null} filename key from figData_s, or null if no match
 */
function findStimulusByActiveValues(figData_s, requiredValues, activeDims) {
  var dimNames = ['color', 'orientation', 'wavelength'];
  var candidates = [];

  for (var key in figData_s) {
    if (!figData_s.hasOwnProperty(key)) continue;
    var data = figData_s[key];
    var isMatch = true;

    for (var i = 0; i < 3; i++) {
      if (activeDims[i] === 1) {
        if (data[dimNames[i]] !== requiredValues[i]) {
          isMatch = false;
          break;
        }
      }
    }

    if (isMatch) {
      candidates.push(key);
    }
  }

  if (candidates.length === 0) {
    console.error("No matching stimulus found for values:", requiredValues,
                  "with active dims:", activeDims);
    return null;
  }

  // Return a random candidate (inactive dims vary across candidates)
  return candidates[Math.floor(Math.random() * candidates.length)];
}


/**
 * Main entry point: given an HA replay game, compute the remapped
 * LA target and the remapped forced-choice figure for a given trial.
 *
 * Call remapGameSetup() once at trial 0, then remapTrialFigure() each trial.
 */

/**
 * Set up a remapped LA game at the start of a new game (trial 0).
 * Computes new dimensions, mapping, and new target.
 *
 * @param {Object} replay    - the saved HA game object
 * @param {Object} figData_s - filtered figure data for the LA icon set
 * @returns {Object} { newTarget, newDims, distancePoints }
 */
function remapGameSetup(replay, figData_s) {
  var oldDims = replay.dimensions;
  var newDims = getNewDimensions(oldDims);
  var mapping = getDimensionMapping(oldDims, newDims);

  // Store mapping globally for use on subsequent trials
  currentDimMapping = mapping;

  console.log("=== DIMENSION REMAP ===");
  console.log("HA dimensions:", oldDims, "→ LA dimensions:", newDims);
  console.log("Dimension mapping:", JSON.stringify(mapping));

  // Remap the target
  var oldTargetValues = parseDimValues(replay.target);
  console.log("HA target:", replay.target, "values:", oldTargetValues);

  var newTargetValues = remapDimValues(oldTargetValues, mapping, newDims);
  console.log("Remapped target values:", newTargetValues);

  var newTargetKey = findStimulusByActiveValues(figData_s, newTargetValues, newDims);
  console.log("LA target:", newTargetKey);

  // Compute distance points with new target and new dimensions
  var distPoints = getPointsFromTarget(figData_s, newTargetKey, newDims);

  return {
    newTarget: newTargetKey,
    newDims: newDims,
    distancePoints: distPoints
  };
}


/**
 * For a given trial, remap the HA figure to a matching LA figure.
 *
 * @param {string} haFigure  - filename of the HA figure for this trial
 * @param {Object} figData_s - filtered figure data for the LA icon set
 * @param {Array}  newDims   - the LA active dimensions
 * @returns {string} filename key of the matching LA figure
 */
function remapTrialFigure(haFigure, figData_s, newDims) {
  var oldFigValues = parseDimValues(haFigure);
  var newFigValues = remapDimValues(oldFigValues, currentDimMapping, newDims);
  var matchingKey = findStimulusByActiveValues(figData_s, newFigValues, newDims);

  console.log("HA figure:", haFigure, "values:", oldFigValues,
              "→ LA figure:", matchingKey, "values:", newFigValues);

  return matchingKey;
}
