"""
LP x Controllability -- data wrangling.

Parses the raw JATOS export into the tidy per-measure CSVs consumed by
`LP_AnalysisPaper.py`: splits the nested trial data into one dataframe per
measure (preference, enjoyment, RT, performance rating, attention, boredom,
BANGS), derives block/session indices, computes per-block average reward and
learning-progress slopes, and assembles the game-level and pairwise-choice
tables.

Input (paths are relative to this file, so run it from the `analysis/` folder):
    data/LP-raw.txt     raw JATOS result export, one JSON object per line.
                        The copy in this repository is a single-participant
                        anonymised example, so re-running this script will not
                        reproduce the full published CSVs.

Outputs (written into `data/`, date-stamped with today's date):
    data/experiment_<date>.csv   data/user_<date>.csv
    data/pref_<date>.csv         data/enjoy_<date>.csv      data/rt_<date>.csv
    data/perf_<date>.csv         data/attention_<date>.csv  data/boredom_<date>.csv
    data/bangs_<date>.csv        data/rt_df_<date>.csv
    data/gamesData_<date>.csv    data/pair_data_all_<date>.csv
    data/pair_data_<date>.csv

Usage:
    python LP_dataWrangling.py
"""

# %% ==========================================================================
# 0. SETUP
# ==========================================================================
import ast
import json
import re
from ast import literal_eval

import datetime
import numpy as np
import pandas as pd
from scipy.stats import linregress

pd.set_option('display.max_columns', None)

# current date -- used to stamp every output filename
date = datetime.date.today()

fileName = "data/LP-raw.txt"

# every output CSV is written here, alongside the input data
OUT = "data/"


# %% ---- 1. Column definitions ------------------------------------------------

# Demographics columns
demoVar = [
    'prolific_id', 'date', 'session', 'age', 'gender', 'happy', 'happyRT', 'demo_responses','demo_rt',
    'totalPayment', 'endExperiment', 'endExperimentAll',
    'baseRate', 'pptFeedback', 'feedRT',
    'anxiety_responses','phq_responses', 'apathy_responses', 'shaps_responses',
    'anxiety_rt','phq_rt', 'apathy_rt', 'shaps_rt'
]

# Experiment variables
expVar = [
    # RL - game
      'rlSession', 'rlCondition', 'rlTrajectory', 'rlBlock', 'rlTrial',
      'rltrialIndex', 'rlFeedback', 'rlFeedbackLabel', 'rlResponse', 'rlResponsePosition', 'rlOptionOrder',
       'rlRT', 'rlCorrect', 'rlTarget', 'rlDimensions', 'rlDimensionsName', 'rlGameID',
    # bangs
      'bangs', 'bangsQorder', 'bangsSession', 'bangsCondition', 'bangsTrajectory',
      'bangsBlock', 'bangsTrial', 'bangsTrialIndex', 'bangsRT',
    # attention
      'attention', 'attentionSession', 'attentionCondition', 'attentionTrajectory',
      'attentionBlock', 'attentionTrial', 'attentionTrialIndex', 'attentionCorrect',
      'attentionRT',
    # enjoyment
      'enjoySession', 'enjoyCondition', 'enjoyTrajectory', 'enjoyTrial','enjoyTrialIndex', 'enjoyBlock', 'enjoy', 'enjoyRT',
    # performance
      'perfCondition', 'perfTrajectory', 'perfChoicePosition', 'perfChoiceLabel', 'perfChoiceOrder', 'perfRatingRT',
    'perfTrial', 'perfTrialIndex','perfBlock',
    # boredom
      'boredomCondition', 'boredomTrajectory', 'boredomBlock', 'boredomTrial', 'boredomTrialIndex',
      'boredom', 'boredomRT',
    # preference
      'prefCondition', 'prefChoiceOrder', 'prefChoiceBlock', 'prefChoiceDim', 'prefPair' ,'prefResponse', 'prefConfGame', 'prefConfChoice',
      'prefConfChoiceRT', 'prefTrial', 'prefTrialIndex' ,'prefBlock',

]


# %% ---- 2. Build the user and experiment dataframes --------------------------

# Initialize data dictionaries for user and experimental data
user_data = {key: [] for key in demoVar}
exp_data = []

with open(fileName, 'r') as file:
    for line in file:
        data = json.loads(line)

        # Extract user data
        user_entry = {key: data[key] for key in demoVar if key in data}
        for key in demoVar:
            if key in user_entry:
                if isinstance(user_entry[key], list) and len(user_entry[key]) > 0:
                    user_data[key].append(user_entry[key][0])
                else:
                    user_data[key].append(None)  # Append default value if the list is empty
            else:
                user_data[key].append(None)

        # Extract experimental data
        exp_entry = {key: data[key] for key in expVar if key in data}
        df = pd.DataFrame()
        for key in expVar:
            if key in exp_entry:
                df[key] = pd.Series(exp_entry[key])
            else:
                df[key] = None
        df['prolific_id'] = user_entry['prolific_id'] * len(df.index)
        exp_data.append(df)


# Create dataframes from the populated data dictionaries
user_df = pd.DataFrame(user_data)
exp_df = pd.concat(exp_data, ignore_index=True)

user_df['date'] = pd.to_datetime(user_df['date'], format='%Y-%m-%dT%H:%M:%S.%fZ')
user_df['endExperiment'] = pd.to_datetime(user_df['endExperiment'], format='%Y-%m-%dT%H:%M:%S.%fZ')
user_df['expDuration'] = (user_df['endExperiment'] - user_df['date']).dt.total_seconds() / 60

# make id first column
first_column = exp_df.pop('prolific_id')
exp_df.insert(0, 'prolific_id', first_column)
exp_df = exp_df.reset_index(drop=True)

print("Number of participants: ", len(user_df["prolific_id"].unique()))


# %% ---- 3. Add demographics to the user data ---------------------------------

# transform string to python object
user_df['demo_responses'] = user_df['demo_responses'].apply(literal_eval)
demoResponse = user_df.loc[0, "demo_responses"]

# demographics data structures
demo_column = [
    'Education',
    'Work',
    'Income',
    'Marital status',
    'Life satisfaction'
];

demographics = [
    ['Less than a high school diploma',
'High school degree or equivalent (e.g. GED)',
'Some college, no degree',
'Associate degree (e.g. AA, AS)',
'Bachelor’s degree (e.g. BA, BS)',
'Master’s degree (e.g. MA, MS, MEd)',
'Professional degree (e.g. MD, DDS, DVM)',
'Doctorate (e.g. PhD, EdD)',
'Prefer not to say'
], ['Employed full time (40 or more hours per week)',
'Employed part time (up to 39 hours per week)',
'Unemployed and currently looking for work',
'Unemployed and not currently looking for work',
'Furlough',
'Student',
'Retired',
'Homemaker',
'Self-employed',
'Unable to work',
'Prefer not to say'
], ['less than £500',
'between £500 and £1000',
'between £1000 and £1500',
'between £1500 and £2000',
'between £2000 and £3000',
'between £3000 and £5000',
'more than £5000',
'Prefer not to say'
   ], ['Single',
'Married or in a domestic partnership',
'Divorced/Separated',
'Widowed',
'Prefer not to say'
], ['0 (not at all)',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10(very)',
  'Prefer not to say']
]

# get all ppt demo responses
colDemo = user_df.loc[:, "demo_responses"]

# Array of array of ppt responses
allDemo = []

for ppt in range(len(colDemo)):
    # get participant demo array
    demoResponse = colDemo[ppt]
    # init ppt array
    demo_array = []
    # get response array
    for i in range(len(demoResponse)):
        index = demoResponse[i]
        demo_array.append(demographics[i][index])
    # add ppt array
    allDemo.append(demo_array)


# create dataframe
demodf =pd.DataFrame(np.row_stack(allDemo), columns=demo_column)

# side join of demo data to enjoy dataframe
user_df = pd.merge(user_df, demodf, left_index=True, right_index=True)


# %% ---- 4. Add mental-health questionnaires ----------------------------------

# Define the question and options mapping from the provided JavaScript file
response_mappings = {
    'anxiety_responses': {
        'questions': [
            '1) I feel pleasant.', '2) I feel nervous and restless.', '3) I feel satisfied with myself.',
            '4) I wish I could be as happy as others seem to be.', '5) I feel like a failure.', '6) I feel rested.',
            '7) I am "calm, cool, and collected".',
            '8) I feel that difficulties are piling up so that I cannot overcome them.',
            "9) I worry too much over something that really doesn't matter.", '10) I am happy.',
            '11) I have disturbing thoughts.', '12) I lack self-confidence.', '13) I feel secure.',
            '14) I make decisions easily.', '15) I feel inadequate.', '16) I am content.',
            '17) I pay attention to this question (please answer "sometimes" if you do).',
            '18) Some unimportant thought runs through my mind and bothers me.',
            "19) I take disappointments so keenly that I can't put them out of my mind.", '20) I am a steady person.',
            '21) I get in a state of tension or turmoil as I think over my recent concerns and interests.'
        ],
        'options': ["Almost never", "Sometimes", "Often", "Almost always"]
    },
    'phq_responses': {
        'questions': [
            '1) Little interest or pleasure in doing things', '2) Feeling down, depressed or hopeless',
            '3) Trouble falling asleep, staying asleep, or sleeping too much', '4) Feeling tired or having little energy',
            '5) Poor appetite or overeating', '6) Select "Nearly every day"',
            '7) Feeling bad about yourself - or that you are a failure or have let yourself or your family down',
            '8) Trouble concentrating on things, such as reading the newspaper or watching television',
            '9) Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual',
            '10) Thought that you would be better off dead, or of hurting yourself in some way'
        ],
        'options': ["Not at All", "Several Days", "More than half the days", "Nearly every day"]
    },
    'apathy_responses': {
        'questions': [
            '1) I am interested in things.', '2) I get things done during the day.', '3) Getting things started on my own is important to me.',
            '4) I am interested in having new experiences.', '5) I am interested in learning new things.', '6) I put little effort into anything.',
            '7) I approach life with intensity.', '8) Seeing a job through to the end is important to me.',
            '9) I spend time doing things that interest me.', '10) Someone has to tell me what to do each day.',
            '11) I am less concerned about my problems than I should be.', '12) I have friends.',
            '13) Getting together with friends is important to me.', '14) When something good happens, I get excited.',
            '15) I have an accurate understanding of my problems.', '16) I pay attention to this question (select "slightly true").',
            '17) Getting things done during the day is important to me.', '18) I have initiative.', '19) I have motivation.'
        ],
        'options': ["Not at all true", "Slightly true", "Somewhat true", "Very true"]
    },
    'shaps_responses': {
        'questions': ['1) I would enjoy my favorite television or radio program',
            '2) I would enjoy being with family or close friends',
            '3) I would find pleasure in my hobbies and pastimes',
            '4) I would be able to enjoy my favorite meal',
            '5) I would enjoy a warm bath or refreshing shower',
            '6) I would find pleasure in the scent of flowers or the smell of a fresh sea breeze or freshly baked bread',
            '7) I would enjoy seeing other people’s smiling faces',
            '8) I would enjoy looking smart when I have made an effort with my appearance',
            '9) I would enjoy reading a book, magazine or newspaper',
            '10) I would enjoy a cup of tea or coffee or my favorite drink',
            '11) I would find pleasure in small things; e.g., bright sunny day, a telephone call from a friend',
            '12) I would be able to enjoy a beautiful landscape or view',
            '13) I would get pleasure from helping others',
            '14) Please select "Definitely agree"',
            '15) I would feel pleasure when I receive praise from other people'],
        'options': ['Definitely agree', 'Agree', 'Disagree', 'Strongly Disagree']
    }
}

# Ensure that response columns are uniformly processed as lists of integers
for column in ['anxiety_responses', 'phq_responses','apathy_responses','shaps_responses']:
    user_df[column] = user_df[column].str.replace(r'[\[\]]', '', regex=True)  # Remove square brackets
    user_df[column] = user_df[column].str.split(',').apply(lambda x: [int(i.strip()) for i in x])  # Convert to list of integers

# Map responses to human-readable text
human_readable_responses = {}

for column, mapping in response_mappings.items():
    questions = mapping['questions']
    options = mapping['options']
    human_readable_responses[column] = []

    for responses in user_df[column]:
        mapped_responses = [f"{questions[i]}: {options[response]}" for i, response in enumerate(responses)]
        human_readable_responses[column].append(mapped_responses)

    # Add the processed responses to the user_dfset as a new column
    user_df[column + "_qa"] = human_readable_responses[column]


# %% ---- 5. Participant exclusions --------------------------------------------

print(user_df.shape)
print(exp_df.shape)

# finalised with V+B (attention checks + RTs > 3std)
remove_ppt = ["P003", "P015", "P070", 'P031']

user_df = user_df[~user_df['prolific_id'].isin(remove_ppt)]
exp_df = exp_df[~exp_df['prolific_id'].isin(remove_ppt)]
print(user_df.shape)
print(exp_df.shape)


# %% ---- 6. Save the user and experiment tables -------------------------------

user_df = user_df.rename(columns={'prolific_id': 'participantID'})
exp_df = exp_df.rename(columns={'prolific_id': 'participantID'})

exp_df.to_csv(f'{OUT}experiment_{date}.csv', encoding='utf-8', index = False)
user_df.to_csv(f'{OUT}user_{date}.csv', encoding='utf-8', index = False)


# %% ---- 7. Split into one dataframe per measure ------------------------------

# # Create dataframes
data = exp_df.copy()

# 1. Choice - preference
pref_df = data.loc[:, ["participantID",'prefCondition', 'prefChoiceOrder', 'prefChoiceBlock', 'prefChoiceDim', 'prefPair' ,'prefResponse', 'prefConfGame', 'prefConfChoice',
      'prefConfChoiceRT', 'prefTrial', 'prefTrialIndex' ,'prefBlock']]
pref_df = pref_df[pd.notnull(pref_df["prefResponse"])].reset_index(drop=True)
# 3. Enjoyment rating
enjoy_df = data.loc[:, ["participantID", 'enjoySession','enjoyCondition','enjoyTrajectory','enjoyTrial','enjoyTrialIndex','enjoyBlock','enjoy','enjoyRT']]
enjoy_df = enjoy_df[pd.notnull(enjoy_df["enjoy"])].reset_index(drop=True)
# 5. Response time
rt_df = data.loc[:, ["participantID", 'rlSession','rlCondition','rlTrajectory','rlDimensionsName','rlBlock','rlTrial','rltrialIndex','rlFeedback','rlFeedbackLabel','rlResponse','rlResponsePosition','rlOptionOrder','rlRT', 'rlGameID']]
rt_df = rt_df[pd.notnull(rt_df["rlRT"])].reset_index(drop=True)
# 6. Performance evaluation
perf_df = data.loc[:, ["participantID", "perfCondition","perfTrajectory", "perfTrial", "perfTrialIndex", "perfBlock","perfChoicePosition","perfChoiceLabel","perfChoiceOrder", "perfRatingRT"]]
perf_df = perf_df[pd.notnull(perf_df["perfChoiceLabel"])].reset_index(drop=True)
# 7. Attention Check
attention_df = data.loc[:, ["participantID", 'attentionSession','attentionCondition','attentionTrajectory','attentionBlock','attentionTrial','attentionTrialIndex','attentionCorrect','attentionRT','attention']]
attention_df = attention_df[pd.notnull(attention_df["attentionCorrect"])].reset_index(drop=True)
# boredom
boredom_df = data.loc[:,["participantID", "boredomCondition","boredomTrajectory", "boredomBlock","boredomTrial","boredomTrialIndex", "boredom","boredomRT"]]
boredom_df = boredom_df[pd.notnull(boredom_df["boredom"])].reset_index(drop=True)
# bangs
bangs_df = data.loc[:, ["participantID", 'bangsSession','bangsCondition','bangsTrajectory','bangsBlock','bangsTrial','bangsTrialIndex','bangsRT','bangs', 'bangsQorder']]
bangs_df = bangs_df[pd.notnull(bangs_df["bangs"])].reset_index(drop=True)


pref_df["choice"] = pref_df["prefConfChoice"]
# Defining the function to replace values based on the criteria
def replace_values(choice):
    if choice == 'indifferent':
        return choice
    word_count = len(choice.split(' et '))
    if word_count == 1:
        return "1D"
    elif word_count == 2:
        return "2D"
    elif word_count == 3:
        return "3D"

# Applying the function to the prefConfChoice column
pref_df['prefConfChoice'] = pref_df['prefConfChoice'].apply(replace_values)

# # save to CSV
pref_df.to_csv(f'{OUT}pref_{date}.csv', sep=',', encoding='utf-8', index = False)
enjoy_df.to_csv(f'{OUT}enjoy_{date}.csv', sep=',', encoding='utf-8', index = False)
rt_df.to_csv(f'{OUT}rt_{date}.csv', sep=',', encoding='utf-8', index = False)
perf_df.to_csv(f'{OUT}perf_{date}.csv', sep=',', encoding='utf-8', index = False)
attention_df.to_csv(f'{OUT}attention_{date}.csv', sep=',', encoding='utf-8', index = False)
boredom_df.to_csv(f'{OUT}boredom_{date}.csv', sep=',', encoding='utf-8', index = False)

# Step 1: Parse the 'bangs' column
bangs_dicts = bangs_df['bangs'].apply(json.loads)
# Step 2: Convert the parsed data into a new dataframe
df_bangs = pd.DataFrame(bangs_dicts.tolist())
# Step 3: Concatenate the original dataframe with the new dataframe (with the 'bangs' column data)
bangs_df = pd.concat([bangs_df, df_bangs], axis=1)
bangs_df.to_csv(f'{OUT}bangs_{date}.csv', sep=',', encoding='utf-8', index = False)


# %% ==========================================================================
# 8. GAME-LEVEL DATA
# ==========================================================================

# remove training
rt_df = rt_df[rt_df["rlSession"] != "training"].reset_index(drop=True)

# blockID all conditions
rt_df['blockID'] = (rt_df.groupby(['participantID']).cumcount() // 15) + 1
# sessionID within condition
rt_df['sessionID'] = (rt_df.groupby(['participantID', 'rlCondition']).cumcount() // (15*3)) + 1
# sessionID all experiment
rt_df['sessionID_all'] = (rt_df.groupby(['participantID']).cumcount() // (15*3)) + 1

rt_df.to_csv(f'{OUT}rt_df_{date}.csv', sep=',', encoding='utf-8', index = False)


# %% ---- 8a. Average reward and learning-progress slope -----------------------

#### Create columns average reward and slope

# REWARD OVERALL
reward = rt_df.groupby(['participantID','blockID']).agg(
    avg_reward = pd.NamedAgg(column="rlFeedback", aggfunc="mean"),
    se_reward = pd.NamedAgg(column="rlFeedback", aggfunc="sem"),
    sum_reward = pd.NamedAgg(column="rlFeedback", aggfunc="sum"),
    mean_rt = pd.NamedAgg(column="rlRT", aggfunc="mean"),
    median_rt = pd.NamedAgg(column="rlRT", aggfunc="median"),
).reset_index()

# slope rt_df
# Function to compute slope
def compute_slope(rt_df):
    slope, intercept, r_value, p_value, std_err = linregress(rt_df['rlTrial'], rt_df['rlFeedback'])
    # return slope, intercept
    return slope

# Apply function to each group
slopes = (
    rt_df.groupby(['participantID', 'blockID'], group_keys=False)
         .apply(compute_slope, include_groups=False)
         .reset_index(name='slope')
)

slopes.columns = ['participantID', 'blockID', 'slope']

################### REMOVE INITIAL TRIALS
#remove initial trials
df2 = rt_df[~ (rt_df["rlTrial"] <= 7)].reset_index(drop=True)

# REWARD - LAST TRIALS
reward2 = df2.groupby(['participantID','blockID']).agg(
    avg_reward2 = pd.NamedAgg(column="rlFeedback", aggfunc="mean"),
    se_reward2 = pd.NamedAgg(column="rlFeedback", aggfunc="sem"),
    sum_reward2 = pd.NamedAgg(column="rlFeedback", aggfunc="sum"),
    mean_rt2 = pd.NamedAgg(column="rlRT", aggfunc="mean"),
    median_rt2 = pd.NamedAgg(column="rlRT", aggfunc="median"),
).reset_index()

# slope - last trials
# Apply function to each group
slopes2 = (
    df2.groupby(['participantID', 'blockID'], group_keys=False)
         .apply(compute_slope, include_groups=False)
         .reset_index(name='slope')
)
slopes2.columns = ['participantID', 'blockID', 'slope2']


# %% ---- 8b. Per-trial feedback, wide ------------------------------------------

# Pivot rt_df to get feedback for each trial as columns
feedback_pivot = rt_df.pivot_table(
    index=["participantID","blockID"],
    columns="rlTrial",
    values="rlFeedback",
    aggfunc="first"
)

# Rename the columns to match the desired format
feedback_pivot.columns = [f"feedback_rlTrial{int(col)}" for col in feedback_pivot.columns]

# Reset index to prepare for merging
feedback_pivot.reset_index(inplace=True)


# %% ---- 8c. Merge in enjoyment, boredom, performance rating, target found -----

new_df = enjoy_df[['participantID','enjoyCondition','enjoyBlock','enjoy']]
merged_2 = pd.merge(rt_df, new_df,
                     left_on= ['participantID','rlCondition','rlBlock'],
                     right_on=['participantID','enjoyCondition', 'enjoyBlock'],
                     how="left"
                    )
new_df = perf_df[['participantID','perfCondition','perfBlock','perfChoiceLabel', "perfChoicePosition"]]
merged_2 = pd.merge(merged_2, new_df,
                     left_on= ['participantID','rlCondition','rlBlock'],
                     right_on=['participantID','perfCondition', 'perfBlock'],
                     how="left"
                    )
new_df = boredom_df[['participantID','boredomCondition','boredomBlock','boredom']]
merged_2 = pd.merge(merged_2, new_df,
                     left_on= ['participantID','rlCondition','rlBlock'],
                     right_on=['participantID','boredomCondition', 'boredomBlock'],
                     how="left"
                    )

merged_2 = merged_2[['participantID', 'rlSession', 'rlCondition', 'rlTrajectory', 'rlBlock',
       'rlTrial', 'rltrialIndex', 'rlFeedback', 'rlResponse', 'rlResponsePosition', 'rlOptionOrder',
                     'rlRT', 'rlGameID', 'blockID', 'sessionID' ,'sessionID_all','enjoy', 'perfChoiceLabel','perfChoicePosition','boredom']]

# Define the function to check for feedback of 100
def if100(feedbacks):
    return feedbacks.eq(100).any()

# Apply the function and create a new column
merged_2['foundTarget'] = merged_2.groupby(['participantID', 'blockID'])['rlFeedback'].transform(if100)

df = merged_2.copy()
df = df[['participantID', 'rlCondition', 'rlTrajectory', 'rlBlock', 'rlGameID',
        'foundTarget','enjoy', 'perfChoiceLabel','perfChoicePosition' ,'boredom','blockID', 'sessionID', 'sessionID_all']]

df['perfChoicePosition']= df['perfChoicePosition'].astype(str)
df = df.drop_duplicates(keep='last')


# %% ---- 8d. Assemble the game-level table ------------------------------------

final = pd.merge(df, reward,
                     left_on= ['participantID','blockID'],
                     right_on=['participantID','blockID'],
                    )

final = pd.merge(final, reward2,
                     left_on= ['participantID','blockID'],
                     right_on=['participantID','blockID'],
                    )

final = pd.merge(final, slopes,
                     left_on= ['participantID','blockID'],
                     right_on=['participantID','blockID'],
                    )

final = pd.merge(final, slopes2,
                     left_on= ['participantID','blockID'],
                     right_on=['participantID','blockID'],
                    )

final = pd.merge(final, feedback_pivot,
                     left_on= ['participantID','blockID'],
                     right_on=['participantID','blockID'],
                    )

final['enjoy'] = final['enjoy'].astype(int)
final['boredom'] = final['boredom'].astype(int)

final.to_csv(f'{OUT}gamesData_{date}.csv', sep=',', encoding='utf-8', index = False)

print(final.columns)


# %% ==========================================================================
# 9. PAIRWISE (PREFERENCE) DATA
# ==========================================================================

# %% ---- 9a. Perceived-performance rating -------------------------------------

# Function to safely parse dictionary strings
def extract_values(text):
    try:
        # Use ast.literal_eval to safely evaluate the string as a Python literal
        # The string appears to be in Python dict format, not JSON
        parsed_dict = ast.literal_eval(text)
        return parsed_dict
    except (SyntaxError, ValueError):
        # Fallback to regex if ast.literal_eval fails
        reward_match = re.search(r"'reward':\s*(\d+)", text)
        slope_match = re.search(r"'slope':\s*(\d+)", text)

        reward = int(reward_match.group(1)) if reward_match else None
        slope = int(slope_match.group(1)) if slope_match else None

        return {'reward': reward, 'slope': slope}

# Extract reward and slope values # ORIGINAL
final['parsed_position'] = final['perfChoicePosition'].apply(extract_values)
final['perfReward'] = final['parsed_position'].apply(lambda x: x.get('reward'))
final['perfSlope'] = final['parsed_position'].apply(lambda x: x.get('slope'))

# Create categorical columns based on the values
final['perfRewardCategory'] = final['perfReward'].apply(lambda x: 'high' if x < 2 else 'low')
final['perfSlopeCategory'] = final['perfSlope'].apply(lambda x: 'increasing' if x < 2 else 'decreasing')

# Column for confidence levels
# NB: previously written as `(x==0 | x==2)`, which Python parses as `x == (0|2)`
# i.e. `x == 2`, because `|` binds tighter than `==`. Corrected to an explicit `or`.
final['perfRewardConf'] = final['perfReward'].apply(lambda x: 'certainly' if (x == 0 or x == 2) else 'probably')
final['perfSlopeConf'] = final['perfSlope'].apply(lambda x: 'certainly' if (x == 0 or x == 2) else 'probably')

contrast = {"decreasing": -.5,
        "increasing":  .5}
final["perfSlopeCategory"] = final["perfSlopeCategory"].map(contrast)
contrast = {"low": -.5,
        "high":  .5}
final["perfRewardCategory"] = final["perfRewardCategory"].map(contrast)


# %% ---- 9b. Preference wrangling ---------------------------------------------

# Create a new column 'choiceNumber' based on the order of choices within each participant
# all choices in a condition
pref_df['choiceNumber'] = pref_df.groupby(['participantID', 'prefCondition']).cumcount() + 1
# all choices in experiment
pref_df['choiceNumber_all'] = pref_df.groupby('participantID').cumcount() + 1
# sessionID in a condition
pref_df['sessionID'] = (pref_df.groupby(['participantID', 'prefCondition']).cumcount() // 3) + 1
# sessionID all experiment
pref_df['sessionID_all'] = (pref_df.groupby(['participantID']).cumcount() // 3) + 1
# each choice in a session
pref_df['choiceTrial'] = pref_df.groupby(['participantID', 'sessionID_all']).cumcount() + 1

# Create left/right game columns

# Parsing the string to handle it as a list
pref_df['prefPairParsed'] = pref_df['prefPair'].apply(lambda x: ast.literal_eval(x) if isinstance(x, str) else x)


# Extracting block numbers, subtracting 1, and populating new columns
pref_df['blockGameLeft'] = pref_df['prefPairParsed'].apply(lambda x: int(x[0].split()[1].replace(":", "")) - 1 if isinstance(x, list) else None)
pref_df['blockGameRight'] = pref_df['prefPairParsed'].apply(lambda x: int(x[1].split()[1].replace(":", "")) - 1 if isinstance(x, list) else None)

# Extracting the desired values
pref_df['prefGameLeft'] = pref_df['prefPairParsed'].apply(lambda x: x[0].split(": ")[1].strip() if isinstance(x, list) else None)
pref_df['prefGameRight'] = pref_df['prefPairParsed'].apply(lambda x: x[1].split(": ")[1].strip() if isinstance(x, list) else None)

pref_df['prefGameLeft'] = pref_df['prefGameLeft'].apply(replace_values)
pref_df['prefGameRight'] = pref_df['prefGameRight'].apply(replace_values)

# Y = left choice (Y/N)
pref_df['lchosen'] = pref_df['prefGameLeft'] == pref_df['prefConfChoice']

# Transforming 'prefGameLeft' and 'prefGameRight' to integers based on the first number in the string
pref_df['gameLeft'] = pref_df['prefGameLeft'].apply(lambda x: int(x[0]) if isinstance(x, str) and x[0].isdigit() else None)
pref_df['gameRight'] = pref_df['prefGameRight'].apply(lambda x: int(x[0]) if isinstance(x, str) and x[0].isdigit() else None)

# column for complexity (based on left choice, Vincent)
pref_df['complexity'] = pref_df['gameLeft'] - pref_df['gameRight']

# Computing 'complexity' column (Bastien)
pref_df['complexity_2'] = pref_df.apply(
    lambda row: row['gameLeft'] - row['gameRight'] if row['lchosen'] else row['gameRight'] - row['gameLeft'],
    axis=1
)


# %% ---- 9c. Final pairwise table ---------------------------------------------

pref_pairwise = pref_df.copy()
reg_final = final.copy()

# Columns of interest from reg_final
columns_of_interest = [
    'enjoy', 'boredom', 'foundTarget', 'avg_reward', 'se_reward',
    'slope', 'avg_reward2', 'se_reward2', 'slope2', 'feedback_rlTrial0',
       'feedback_rlTrial1', 'feedback_rlTrial2', 'feedback_rlTrial3',
       'feedback_rlTrial4', 'feedback_rlTrial5', 'feedback_rlTrial6',
       'feedback_rlTrial7', 'feedback_rlTrial8', 'feedback_rlTrial9',
       'feedback_rlTrial10', 'feedback_rlTrial11', 'feedback_rlTrial12',
       'feedback_rlTrial13', 'feedback_rlTrial14', "perfSlopeCategory", "perfRewardCategory"
]

# Ensure data consistency in key columns
key_columns = ['sessionID_all', 'blockGameLeft', 'blockGameRight', 'rlBlock']
for col in key_columns:
    if col in pref_pairwise.columns:
        pref_pairwise[col] = pref_pairwise[col].astype(str)
    if col in reg_final.columns:
        reg_final[col] = reg_final[col].astype(str)

# Merge to get left game characteristics
left_merge = pref_pairwise.merge(
    reg_final[['participantID','sessionID_all', 'rlBlock'] + columns_of_interest],
    left_on=['participantID','sessionID_all', 'blockGameLeft'],
    right_on=['participantID','sessionID_all', 'rlBlock'],
    how='left'
).rename(columns={col: f'l{col.capitalize()}' for col in columns_of_interest})

# Merge to get right game characteristics
final_df = left_merge.merge(
    reg_final[['participantID','sessionID_all', 'rlBlock'] + columns_of_interest],
    left_on=['participantID','sessionID_all', 'blockGameRight'],
    right_on=['participantID','sessionID_all', 'rlBlock'],
    how='left'
).rename(columns={col: f'r{col.capitalize()}' for col in columns_of_interest})

# Convert boolean columns to integers for difference computation
for col in ['Foundtarget']:
    final_df[f'l{col}'] = final_df[f'l{col}'].astype(int)
    final_df[f'r{col}'] = final_df[f'r{col}'].astype(int)


# Compute differences for the selected columns
for col in columns_of_interest:
    final_df[f'diff{col.capitalize()}'] = final_df[f'l{col.capitalize()}'] - final_df[f'r{col.capitalize()}']

# Drop unnecessary columns
columns_to_drop = ['rlBlock_x', 'rlBlock_y']
final_df.drop(columns=columns_to_drop, inplace=True, errors='ignore')


final_df.rename(columns={'gameLeft': 'lComplexity',
                         'gameRight': 'rComplexity',
                        'complexity': 'diffComplexity'}, inplace=True)

final_df.to_csv(f'{OUT}pair_data_all_{date}.csv', sep=',', encoding='utf-8', index = False)

final_df.rename(columns={'diffPerfslopecategory': 'diffPerceivedSlope',
                         'diffPerfrewardcategory': 'diffPerceivedReward',}, inplace=True)

columns = ['participantID',
 'prefCondition',
 'prefChoiceOrder',
 'prefChoiceBlock',
 'prefChoiceDim',
 'prefPair',
 'prefResponse',
 'prefConfGame',
 'prefConfChoice',
 'prefConfChoiceRT',
 'prefTrial',
 'prefTrialIndex',
 'prefBlock',
 'choice',
 'choiceNumber',
 'choiceNumber_all',
 'sessionID',
 'sessionID_all',
 'choiceTrial',
 'prefPairParsed',
 'blockGameLeft',
 'blockGameRight',
 'prefGameLeft',
 'prefGameRight',
 'lchosen',
 'lComplexity',
 'rComplexity',
 'diffComplexity',
 'complexity_2',
 'lEnjoy',
 'lBoredom',
 'lFoundtarget',
 'lAvg_reward',
 'lSe_reward',
 'lSlope',
 'lAvg_reward2',
 'lSe_reward2',
 'lSlope2',
 'rEnjoy',
 'rBoredom',
 'rFoundtarget',
 'rAvg_reward',
 'rSe_reward',
 'rSlope',
 'rAvg_reward2',
 'rSe_reward2',
 'rSlope2',
 'diffEnjoy',
 'diffBoredom',
 'diffFoundtarget',
 'diffAvg_reward',
 'diffSe_reward',
 'diffSlope',
 'diffAvg_reward2',
 'diffSe_reward2',
 'diffSlope2',
 'diffPerceivedSlope',
 'diffPerceivedReward'
]
final_df = final_df[columns]
final_df.to_csv(f'{OUT}pair_data_{date}.csv', sep=',', encoding='utf-8', index = False)
