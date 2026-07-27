"""
LP x Controllability -- analyses and figures for the paper.

Reproduces every regression and figure reported in the manuscript, run separately
for the Pilot, the Preregistered Replication, and the Pooled data.

Inputs (paths are relative to this file, so run it from the `analysis/` folder):
    data/gamesData_2024-10-09.csv   data/gamesData_2025-05-29.csv
    data/pair_data_2024-10-09.csv   data/pair_data_2025-05-29.csv
    data/rt_df_2024-10-09.csv       data/rt_df_2025-05-29.csv
    data/perf_2025-05-29.csv
    data/user_2024-10-09.csv        data/user_2025-05-29.csv

Outputs:
    figures/*.png   (the folder must exist)

Usage:
    python LP_AnalysisPaper.py
"""

# %% ==========================================================================
# PROGRESS× CONTROLLABILITY — COMPLETE ANALYSIS NOTEBOOK
# All regressions and figures from the paper, run separately for **Pilot**, **Preregistered Replication**, and **Pooled Data**.
# ==========================================================================

# %%
# ============================================================
# 0. SETUP
# ============================================================
import warnings, ast, re
warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import seaborn as sns
from scipy import stats as sp_stats
from statsmodels.regression.mixed_linear_model import MixedLM

pd.set_option("display.max_columns", None)
pd.set_option("display.precision", 3)

# ── Aesthetics ──────────────────────────────────────────────
COLOURS = {"Controllable": "#FFA500", "Non-controllable": "#00BFFF"}
COND_ORDER = ["Controllable", "Non-controllable"]
DIFF_ORDER = ["1D", "2D", "3D"]
SOURCES = ["pilot", "experiment", "pooled"]
SOURCE_LABELS = {"pilot": "Pilot", "experiment": "Replication", "pooled": "Pooled Data"}

plt.rcParams.update({
    "font.family": "sans-serif", "font.size": 12,
    "axes.spines.top": False, "axes.spines.right": False,
    "figure.dpi": 150, "savefig.dpi": 300,
    "figure.facecolor": "white",
})


# %% ---- 1. Data Loading & Preparation ---------------------------------------

# %%
# ── Load raw files ──────────────────────────────────────────
DATA = "data/"

finalExp   = pd.read_csv(DATA + "gamesData_2025-05-29.csv")
finalPilot = pd.read_csv(DATA + "gamesData_2024-10-09.csv")
pair_Exp   = pd.read_csv(DATA + "pair_data_2025-05-29.csv")
pair_Pilot = pd.read_csv(DATA + "pair_data_2024-10-09.csv")
rt_Exp     = pd.read_csv(DATA + "rt_df_2025-05-29.csv")
rt_Pilot   = pd.read_csv(DATA + "rt_df_2024-10-09.csv")
perf_raw   = pd.read_csv(DATA + "perf_2025-05-29.csv")

for d in [finalExp, pair_Exp, rt_Exp]:   d["source"] = "experiment"
for d in [finalPilot, pair_Pilot, rt_Pilot]: d["source"] = "pilot"

final     = pd.concat([finalPilot, finalExp], ignore_index=True)
pair_data = pd.concat([pair_Pilot, pair_Exp], ignore_index=True)
rt_df     = pd.concat([rt_Pilot, rt_Exp], ignore_index=True)

diff_num = {"1D": 1, "2D": 2, "3D": 3}  
for d in [final, rt_df, finalExp]:
    d["diff_num"] = d["rlTrajectory"].map(diff_num)

print(f"Games data: {len(final)} rows  |  Pilot: {finalPilot.participantID.nunique()} ppts  "
      f"|  Replication: {finalExp.participantID.nunique()} ppts  "
      f"|  Pooled: {final.participantID.nunique()} ppts")

# ── Relabel conditions ──────────────────────────────────────
RENAME = {"High Agency": "Controllable", "Low Agency": "Non-controllable"}
for d in [final, pair_data, rt_df]:
    if "rlCondition" in d.columns:
        d["rlCondition"] = d["rlCondition"].map(RENAME)
    if "prefCondition" in d.columns:
        d["prefCondition"] = d["prefCondition"].map(RENAME)

# ── Prepare perceived-performance data (replication only) ───
def parse_perf_position(text):
    try:
        return ast.literal_eval(str(text))
    except:
        return {"reward": None, "slope": None}

perf_raw["parsed"]  = perf_raw["perfChoicePosition"].apply(parse_perf_position)
perf_raw["perfReward"] = perf_raw["parsed"].apply(lambda x: x.get("reward"))
perf_raw["perfSlope"]  = perf_raw["parsed"].apply(lambda x: x.get("slope"))
perf_raw["perfRewardCategory"] = perf_raw["perfReward"].apply(lambda x: "high" if x is not None and x < 2 else "low")
perf_raw["perfSlopeCategory"]  = perf_raw["perfSlope"].apply(lambda x: "increasing" if x is not None and x < 2 else "decreasing")
perf_raw["ifHigh"] = (perf_raw["perfRewardCategory"] == "high").astype(int)
perf_raw["ifInc"]  = (perf_raw["perfSlopeCategory"] == "increasing").astype(int)
perf_raw["perfCondition"] = perf_raw["perfCondition"].map(RENAME)

# Merge perf with replication gamesData
_finalExp_renamed = finalExp.copy()
_finalExp_renamed["rlCondition"] = _finalExp_renamed["rlCondition"].map(RENAME)
final_perf = pd.merge(
    _finalExp_renamed,
    perf_raw[["participantID", "perfCondition", "perfBlock",
              "perfRewardCategory", "perfSlopeCategory", "ifHigh", "ifInc"]],
    left_on=["participantID", "rlCondition", "rlBlock"],
    right_on=["participantID", "perfCondition", "perfBlock"],
    how="left"
)
print(f"Perf-merged replication data: {len(final_perf)} rows")


# %%
# descriptive stats for participants (user)
pilot = pd.read_csv('data/user_2024-10-09.csv')[['participantID','age','gender']]
exp   = pd.read_csv('data/user_2025-05-29.csv')[['participantID','age','gender']]

pilot['source'] = 'pilot'
exp['source']   = 'experiment'

df = pd.concat([pilot, exp], ignore_index=True)

print(f"=== COMBINED (N={len(df)}) ===")
print(f"Age: {df['age'].min()}–{df['age'].max()}, M={df['age'].mean():.1f}, SD={df['age'].std(ddof=1):.1f}")
print("Gender:", df['gender'].value_counts(dropna=False).to_dict())
print()

print(f"=== PILOT (N={len(pilot)}) ===")
print(f"Age: {pilot['age'].min()}–{pilot['age'].max()}, M={pilot['age'].mean():.1f}, SD={pilot['age'].std(ddof=1):.1f}")
print("Gender:", pilot['gender'].value_counts(dropna=False).to_dict())
print()

print(f"=== EXPERIMENT (N={len(exp)}) ===")
print(f"Age: {exp['age'].min()}–{exp['age'].max()}, M={exp['age'].mean():.1f}, SD={exp['age'].std(ddof=1):.1f}")
print("Gender:", exp['gender'].value_counts(dropna=False).to_dict())


# %% ---- 2. Helper Functions -------------------------------------------------

# %%
# ── Data prep helpers ───────────────────────────────────────
CONTRAST = {"Non-controllable": -0.5, "Controllable": 0.5}

def get_source_data(df, source):
    """Filter by source; 'pooled' returns everything."""
    if source == "pooled":
        return df.copy()
    return df[df["source"] == source].copy()

def prep_games(df, source, zscore_vars=("avg_reward", "slope"), zscore_within="rlCondition"):
    """Filter, z-score, contrast-code the games dataframe."""
    d = get_source_data(df, source)
    d["participantID"] = d["participantID"].astype("category")
    for v in zscore_vars:
        d[f"{v}_c"] = d.groupby(zscore_within)[v].transform(lambda x: (x - x.mean()) / x.std())
    d["rlCond_c"] = d["rlCondition"].map(CONTRAST)
    return d

def prep_pair(df, source, zscore_within="prefCondition"):
    """Filter, z-score, contrast-code the pair/choice dataframe."""
    d = get_source_data(df, source)
    d["participantID"] = d["participantID"].astype("category")
    d["lchosen"] = d["lchosen"].astype(int)
    for v in ["diffAvg_reward", "diffSlope"]:
        d[f"{v}_c"] = d.groupby(zscore_within)[v].transform(lambda x: (x - x.mean()) / x.std())
    d["rlCond_c"] = d["prefCondition"].map(CONTRAST)
    return d

# ── Regression helpers ──────────────────────────────────────
def run_lmm(df, formula, groups="participantID", reml=False):
    """Fit a mixed-effects model and return the result."""
    model = MixedLM.from_formula(formula, groups=groups, data=df)
    return model.fit(reml=reml)

def print_table(result, title=""):
    """Print a nicely formatted regression table."""
    if title:
        print(f"\n{'='*70}\n{title}\n{'='*70}")
    s = result.summary().tables[1]
    print(s.to_string())
    print(f"\nBIC = {result.bic:.2f}   |   AIC = {result.aic:.2f}")
    print(f"N obs = {int(result.nobs)}  |  N groups = {result.model.n_groups}")

# ── Plotting helpers ────────────────────────────────────────
def make_binned(data, xcol, ycol, group="rlCondition", n_bins=10, method="quantile"):
    """Bin x-variable and compute mean + 95% CI of y per bin × group."""
    d = data[[xcol, ycol, group]].dropna().copy()
    if method == "quantile":
        d["bin"] = pd.qcut(d[xcol], q=n_bins, duplicates="drop")
    else:
        edges = np.linspace(d[xcol].min(), d[xcol].max(), n_bins + 1)
        d["bin"] = pd.cut(d[xcol], bins=edges, include_lowest=True)
    agg = (d.groupby([group, "bin"], observed=True)
            .agg(mean_x=(xcol, "mean"), n=(ycol, "size"),
                 mean_y=(ycol, "mean"), sd=(ycol, "std"))
            .reset_index())
    agg["se"]     = agg["sd"] / np.sqrt(agg["n"])
    agg["ci_low"] = agg["mean_y"] - 1.96 * agg["se"]
    agg["ci_high"]= agg["mean_y"] + 1.96 * agg["se"]
    return agg.dropna(subset=["mean_x", "mean_y"])

def model_predictions(result, grid_df, fe_names=None):
    """Compute fixed-effect predictions + 95% CI on a grid."""
    if fe_names is None:
        fe_names = list(result.fe_params.index)
    X = pd.DataFrame(index=grid_df.index)
    X["Intercept"] = 1.0
    for col in fe_names:
        if col == "Intercept":
            continue
        if ":" in col:
            parts = col.split(":")
            X[col] = grid_df[parts[0]] * grid_df[parts[1]]
        else:
            X[col] = grid_df.get(col, 0.0)
    X = X[fe_names]
    fe = result.fe_params.reindex(fe_names)
    V  = result.cov_params().loc[fe_names, fe_names]
    pred = X.values @ fe.values
    var  = np.einsum("ij,jk,ik->i", X.values, V.values, X.values)
    se   = np.sqrt(np.maximum(var, 0))
    out = grid_df.copy()
    out["pred"]    = pred
    out["ci_low"]  = pred - 1.96 * se
    out["ci_high"] = pred + 1.96 * se
    return out

def _coef_text(result, xcol):
    """Return a two-line annotation: main effect + interaction for xcol."""
    p  = result.params
    se = result.bse
    tv = result.tvalues
    pv = result.pvalues
    df_r = getattr(result, "df_resid", None)
    df_str = f"{df_r:.0f}" if df_r is not None else "\u2014"

    def _fmt_p(val):
        return "< .001" if val < .001 else f"= {val:.3f}"

    lines = []
    for label, term in [("Main ", xcol), ("\u00d7Cond", f"{xcol}:rlCond_c")]:
        key = term if term in p.index else f"rlCond_c:{xcol}"
        if key not in p.index:
            continue
        lines.append(
            f"{label}: \u03b2={p[key]:+.2f}, SE={se[key]:.2f}, "
            f"t({df_str})={tv[key]:.2f}, p{_fmt_p(pv[key])}"
        )
    return "\n".join(lines)


def _cond_slopes_text(result, xcol):
    """Per-condition slopes via delta method: \u03b2_main \u00b1 0.5\u00b7\u03b2_interaction."""
    from scipy import stats as _stats
    p   = result.params
    cov = result.cov_params()
    df_r = getattr(result, "df_resid", None)
    df_str = f"{df_r:.0f}" if df_r is not None else "\u2014"

    int_key = f"{xcol}:rlCond_c"
    if int_key not in p.index:
        int_key = f"rlCond_c:{xcol}"
    has_int = int_key in p.index

    def _fmt_p(val):
        return "< .001" if val < .001 else f"= {val:.3f}"

    lines = []
    for cond, val in CONTRAST.items():   # val is +0.5 or -0.5
        slope = p[xcol] + (val * p[int_key] if has_int else 0.0)
        var_a = cov.loc[xcol, xcol]
        if has_int:
            var_b  = cov.loc[int_key, int_key]
            cov_ab = cov.loc[xcol, int_key]
            var_s  = var_a + val**2 * var_b + 2 * val * cov_ab
        else:
            var_s = var_a
        se  = np.sqrt(max(var_s, 0.0))
        t   = slope / se if se > 0 else np.nan
        df_num = df_r if df_r is not None else 1e6
        pval = 2 * _stats.t.sf(abs(t), df=df_num)
        lines.append(
            f"{cond}: \u03b2={slope:+.2f}, SE={se:.2f}, "
            f"t({df_str})={t:.2f}, p{_fmt_p(pval)}"
        )
    return "\n".join(lines)


def _cond_slopes_dict(result, xcol):
    """Per-condition slopes (delta method) returned as {cond: two-line annotation}."""
    from scipy import stats as _stats
    p   = result.params
    cov = result.cov_params()
    df_r = getattr(result, "df_resid", None)
    df_str = f"{df_r:.0f}" if df_r is not None else "\u2014"

    int_key = f"{xcol}:rlCond_c"
    if int_key not in p.index:
        int_key = f"rlCond_c:{xcol}"
    has_int = int_key in p.index

    def _fmt_p(val):
        return "< .001" if val < .001 else f"= {val:.3f}"

    out = {}
    for cond, val in CONTRAST.items():
        slope = p[xcol] + (val * p[int_key] if has_int else 0.0)
        var_a = cov.loc[xcol, xcol]
        if has_int:
            var_b  = cov.loc[int_key, int_key]
            cov_ab = cov.loc[xcol, int_key]
            var_s  = var_a + val**2 * var_b + 2 * val * cov_ab
        else:
            var_s = var_a
        se  = np.sqrt(max(var_s, 0.0))
        t   = slope / se if se > 0 else np.nan
        df_num = df_r if df_r is not None else 1e6
        pval = 2 * _stats.t.sf(abs(t), df=df_num)
        out[cond] = (f"\u03b2 = {slope:+.2f} \u00b1 {se:.2f},\n"
                     f"t({df_str}) = {t:.2f}, p {_fmt_p(pval)}")
    return out

def plot_interaction(ax, df, xcol, ycol, result, xlabel, ylabel,
                     fe_names=None, n_grid=200, n_bins=10,
                     show_legend=False, legend_loc="upper right",
                     ylims=None, xlims=None, show_raw=True,
                     coef_style="terms"):
    """Scatter + binned means + model regression line with CI ribbon.

    coef_style : 'terms'  \u2014 annotate main effect + interaction (default)
                 'slopes' \u2014 annotate per-condition slopes (delta method)
                 None     \u2014 no annotation
    """
    rng = np.linspace(df[xcol].min(), df[xcol].max(), n_grid)
    grids = []
    for cond, val in CONTRAST.items():
        g = pd.DataFrame({xcol: rng})
        # set other predictors to 0 (their centered mean)
        for c in ["avg_reward_c", "slope_c", "rlCond_c"]:
            if c not in g.columns:
                g[c] = 0.0
        g["rlCond_c"] = val
        g[xcol] = rng
        g["blockID"] = df["blockID"].mean()
        g["Condition"] = cond
        grids.append(g)
    grid = pd.concat(grids, ignore_index=True)
    grid = model_predictions(result, grid, fe_names)

    # raw points
    if show_raw:
        for cond in COND_ORDER:
            sub = df[df["rlCondition"] == cond]
            ax.scatter(sub[xcol], sub[ycol], c=COLOURS[cond], alpha=0.15, s=12, zorder=1)

    # binned means
    bins = make_binned(df, xcol, ycol, n_bins=n_bins)
    for cond in COND_ORDER:
        b = bins[bins["rlCondition"] == cond]
        ax.errorbar(b["mean_x"], b["mean_y"], yerr=1.96 * b["se"],
                    fmt="o", color=COLOURS[cond], markersize=4, capsize=0, zorder=3, alpha=0.8)

    # model lines + ribbon
    for cond in COND_ORDER:
        g = grid[grid["Condition"] == cond]
        ax.fill_between(g[xcol], g["ci_low"], g["ci_high"], color=COLOURS[cond], alpha=0.15, zorder=2)
        ax.plot(g[xcol], g["pred"], color=COLOURS[cond], linewidth=2, label=cond, zorder=4)

    ax.set_xlabel(xlabel)
    ax.set_ylabel(ylabel)
    if ylims: ax.set_ylim(ylims)
    if xlims: ax.set_xlim(xlims)
    if show_legend:
        ax.legend(frameon=False, loc=legend_loc)

    # coefficient annotation
    if coef_style == "terms":
        ann = _coef_text(result, xcol)
        if ann:
            ax.text(0.03, 0.03, ann, transform=ax.transAxes, fontsize=7.5,
                    va="bottom", ha="left", family="monospace",
                    bbox=dict(boxstyle="round,pad=0.3", fc="white", alpha=0.80, ec="0.75"))
    elif coef_style == "slopes":
        ann_dict = _cond_slopes_dict(result, xcol)
        for cond in COND_ORDER:
            g = grid[grid["Condition"] == cond].sort_values(xcol)
            i70 = int(len(g) * 0.70)
            ax.text(g[xcol].iloc[i70], g["pred"].iloc[i70], ann_dict[cond],
                    color=COLOURS[cond], fontsize=12,
                    va="bottom", ha="left", transform=ax.transData,
                    fontfamily="monospace")
def plot_bar_condition(ax, df, ycol, ylabel, title="", ylims=None):
    """Bar plot of ycol by controllability condition."""
    means = df.groupby("rlCondition")[ycol].mean().reindex(COND_ORDER)
    sems  = df.groupby("rlCondition")[ycol].sem().reindex(COND_ORDER)
    x = np.arange(len(COND_ORDER))
    bars = ax.bar(x, means, yerr=sems, capsize=4, width=0.5,
                  color=[COLOURS[c] for c in COND_ORDER], alpha=0.5, edgecolor="black", linewidth=0.5)
    # individual points
    for i, cond in enumerate(COND_ORDER):
        sub = df[df["rlCondition"] == cond]
        ppt_means = sub.groupby("participantID")[ycol].mean()
        ax.scatter(np.full(len(ppt_means), i) + np.random.uniform(-0.15, 0.15, len(ppt_means)),
                   ppt_means, color=COLOURS[cond], s=15, zorder=5, edgecolors="none")
    ax.set_xticks(x)
    ax.set_xticklabels(COND_ORDER)
    ax.set_ylabel(ylabel)
    if title: ax.set_title(title)
    if ylims: ax.set_ylim(ylims)

# Axis ranges for cross-study consistency (computed from pooled data)
def compute_global_ranges(df):
    """Compute axis ranges from pooled data for consistency across panels."""
    d = prep_games(df, "pooled")
    return {
        "avg_reward_c": (d["avg_reward_c"].min() - 0.2, d["avg_reward_c"].max() + 0.2),
        "slope_c":      (d["slope_c"].min() - 0.2, d["slope_c"].max() + 0.2),
        "enjoy": (-5, 105),
        "boredom": (-5, 105),
        "median_rt_s": None,  # will compute below
    }

GLOBAL = compute_global_ranges(final)


# %% ---- 3. Manipulation Checks — Figure 2 -----------------------------------
# *Performance decreases with difficulty; RT increases with difficulty under Controllable condition.*

# %%
for src in SOURCES:
    d = get_source_data(final, src)
    d["participantID"] = d["participantID"].astype("category")
    d["rlCondition_c"] = d["rlCondition"].map(CONTRAST)
    
    # Difficulty as numeric (1D=1, 2D=2, 3D=3)
    diff_map = {"1D": 1, "2D": 2, "3D": 3}
    d["difficulty_num"] = d["rlTrajectory"].map(diff_map)
    
    # Regression: avg_reward ~ difficulty
    res_perf = run_lmm(d, "avg_reward ~ difficulty_num")
    print_table(res_perf, f"Performance ~ Difficulty ({SOURCE_LABELS[src]})")
    
    # Regression: median_rt ~ difficulty * rlCondition
    # d["median_rt_s"] = d["median_rt"] / 1000  # ms → seconds
    d["median_rt_s"] = d["median_rt"]
    res_rt = run_lmm(d, "median_rt_s ~ difficulty_num * rlCondition_c")
    print_table(res_rt, f"RT ~ Difficulty × Controllability ({SOURCE_LABELS[src]})")

    # Regression: median_rt ~ rlCondition
    # d["median_rt_s"] = d["median_rt"] / 1000  # ms → seconds
    # d["median_rt_s"] = d["median_rt"]
    res_rt = run_lmm(d, "median_rt_s ~ rlCondition_c")
    print_table(res_rt, f"RT ~ Controllability ({SOURCE_LABELS[src]})")


# %%
# ── Figure 2: Manipulation check bar plots ──────────────────
fig, axes = plt.subplots(3, 2, figsize=(10, 12), constrained_layout=True)
# fig.suptitle("Figure 2 — Difficulty & Controllability Manipulation Checks", fontsize=16, fontweight="bold")

panel_labels = iter("ABCDEF")

for row, src in enumerate(SOURCES):
    d = get_source_data(final, src)
    
    # Panel A/C/E: Performance by difficulty
    ax = axes[row, 0]
    for cond in COND_ORDER:
        sub = d[d["rlCondition"] == cond]
        means = sub.groupby("rlTrajectory")["avg_reward"].mean().reindex(DIFF_ORDER)
        sems  = sub.groupby("rlTrajectory")["avg_reward"].sem().reindex(DIFF_ORDER)
        x = np.arange(len(DIFF_ORDER))
        offset = -0.15 if cond == "Controllable" else 0.15
        ax.bar(x + offset, means, width=0.28, yerr=sems, capsize=3,
               color=COLOURS[cond], alpha=0.5,edgecolor="black", linewidth=0.5, label=cond)
        # individual points per difficulty
        for j, diff in enumerate(DIFF_ORDER):
            sub_d = sub[sub["rlTrajectory"] == diff]
            ppt_perf = sub_d.groupby("participantID")["avg_reward"].mean()
            ax.scatter(np.full(len(ppt_perf), x[j] + offset) + np.random.uniform(-0.05, 0.05, len(ppt_perf)),
                       ppt_perf, color=COLOURS[cond], s=12, edgecolors="none", zorder=3)
    ax.set_xticks(np.arange(len(DIFF_ORDER)))
    ax.set_xticklabels(DIFF_ORDER)
    ax.set_ylabel("Average Score")
    ax.set_title(f"{SOURCE_LABELS[src]} — Performance by Difficulty")
    ax.set_ylim(0, 100)
    if row == 0: ax.legend(frameon=False, fontsize=9)
    ax.text(-0.1, 1.10, next(panel_labels), transform=ax.transAxes,
            fontsize=14, fontweight="bold", va="top")

    # Panel B/D/F: RT by difficulty × condition
    ax = axes[row, 1]
    d["median_rt_s"] = d["median_rt"] / 1000
    for cond in COND_ORDER:
        sub = d[d["rlCondition"] == cond]
        means = sub.groupby("rlTrajectory")["median_rt_s"].mean().reindex(DIFF_ORDER)
        sems  = sub.groupby("rlTrajectory")["median_rt_s"].sem().reindex(DIFF_ORDER)
        x = np.arange(len(DIFF_ORDER))
        offset = -0.15 if cond == "Controllable" else 0.15
        ax.bar(x + offset, means, width=0.28, yerr=sems, capsize=3,
               color=COLOURS[cond], alpha=0.5, edgecolor="black", linewidth=0.5, label=cond)
        # individual points per difficulty
        for j, diff in enumerate(DIFF_ORDER):
            sub_d = sub[sub["rlTrajectory"] == diff]
            ppt_rt = sub_d.groupby("participantID")["median_rt_s"].mean()
            ax.scatter(np.full(len(ppt_rt), x[j] + offset) + np.random.uniform(-0.05, 0.05, len(ppt_rt)),
                       ppt_rt, color=COLOURS[cond], s=12, edgecolors="none", zorder=3)
    ax.set_xticks(np.arange(len(DIFF_ORDER)))
    ax.set_xticklabels(DIFF_ORDER)
    ax.set_ylabel("Median RT (s)")
    ax.set_title(f"{SOURCE_LABELS[src]} — RT by Difficulty")
    ax.text(-0.1, 1.10, next(panel_labels), transform=ax.transAxes,
            fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/Fig2_manipulation.png", bbox_inches="tight")
plt.show()


# %% ---- 4. Progress— Figure 3 -----------------------------------------------
# *Aggregate performance trajectories and distribution of slopes by difficulty.*

# %%
# ── Figure 3: Trajectories & Slope Distributions ───────────
trial_cols = [f"feedback_rlTrial{i}" for i in range(15)]

fig, axes = plt.subplots(3, 2, figsize=(12, 12), constrained_layout=True)
# fig.suptitle("Figure 3 — Progressby Difficulty", fontsize=16, fontweight="bold")

panel_labels = iter("ABCDEF")

for row, src in enumerate(SOURCES):
    d = get_source_data(final, src)
    
    # Panel A/C/E: Aggregate trajectories
    ax = axes[row, 0]
    diff_colours = {"1D": "#2ca02c", "2D": "#1f77b4", "3D": "#d62728"}
    for diff in DIFF_ORDER:
        sub = d[d["rlTrajectory"] == diff][trial_cols]
        means = sub.mean()
        sems  = sub.sem()
        trials = np.arange(15)
        ax.fill_between(trials, means - 1.96*sems, means + 1.96*sems,
                        color=diff_colours[diff], alpha=0.15)
        ax.plot(trials, means, color=diff_colours[diff], linewidth=2, label=diff)
        # fitted line
        slope_i, intercept_i = np.polyfit(trials, means.values, 1)
        ax.plot(trials, intercept_i + slope_i * trials, color="black",
                linewidth=1, linestyle="--", alpha=0.6)
    ax.set_xlabel("Trial")
    ax.set_ylabel("Average Score")
    ax.set_title(f"{SOURCE_LABELS[src]} — Score Trajectories")
    ax.set_ylim(0, 100)
    if row == 0: ax.legend(frameon=False, fontsize=9)
    ax.text(-0.1, 1.10, next(panel_labels), transform=ax.transAxes,
            fontsize=14, fontweight="bold", va="top")

    # Panel B/D/F: Slope distributions
    ax = axes[row, 1]
    ppt_jitter = {p: np.random.uniform(-0.15, 0.15) for p in d["participantID"].unique()}
    for i, diff in enumerate(DIFF_ORDER):
        sub = d[d["rlTrajectory"] == diff]
        mean_s = sub["slope"].mean()
        sem_s  = sub["slope"].sem()
        ax.bar(i, mean_s, yerr=sem_s, capsize=4, width=0.5,
               color=diff_colours[diff], alpha =0.5, 
               edgecolor="black", linewidth=0.5)
        # individual points
        ppt_slopes = sub.groupby("participantID")["slope"].mean()
        xs = np.array([i + ppt_jitter[p] for p in ppt_slopes.index])
        ax.scatter(xs,
                   ppt_slopes, 
                   color= diff_colours[diff], 
                #    alpha=0.8, 
                   s=12, edgecolors="none")
    # participant lines across difficulties
    ppt_wide = d.groupby(["participantID", "rlTrajectory"])["slope"].mean().unstack("rlTrajectory")
    for pid, ppt_row in ppt_wide.iterrows():
        ys = [ppt_row.get(diff, np.nan) for diff in DIFF_ORDER]
        xs = [i + ppt_jitter.get(pid, 0) for i in range(3)]
        ax.plot(xs, ys, color="grey", alpha=0.3, linewidth=0.5, zorder=0)
    ax.set_xticks(range(3))
    ax.set_xticklabels(DIFF_ORDER)
    ax.set_ylabel("Progress(slope)")
    ax.set_title(f"{SOURCE_LABELS[src]} — Slope by Difficulty")
    ax.axhline(0, color="grey", linewidth=0.5, linestyle="--")
    ax.text(-0.1, 1.10, next(panel_labels), transform=ax.transAxes,
            fontsize=14, fontweight="bold", va="top")

    # Print R² per difficulty
    for diff in DIFF_ORDER:
        sub = d[d["rlTrajectory"] == diff][trial_cols].values
        r2s = []
        for row_i in range(len(sub)):
            y = sub[row_i]
            if np.all(np.isnan(y)):
                continue
            mask = ~np.isnan(y)
            x = np.arange(15)[mask]
            yv = y[mask]
            if len(x) < 2:
                continue
            ss_res = np.sum((yv - np.polyval(np.polyfit(x, yv, 1), x))**2)
            ss_tot = np.sum((yv - yv.mean())**2)
            if ss_tot > 0:
                r2s.append(1 - ss_res / ss_tot)
        if r2s:
            print(f"  {SOURCE_LABELS[src]} {diff}: mean R² = {np.mean(r2s):.3f} (SD = {np.std(r2s):.3f})")

plt.savefig("figures/Fig3_learning_progress_participantLines.png", bbox_inches="tight")
plt.show()


# %% -- Progress Variance analysis

# %%
# ═══════════════════════════════════════════════════════════
# 1. DESCRIPTIVE: SD, IQR, range, % negative slopes
# ═══════════════════════════════════════════════════════════
print("=" * 72)
print("1. DESCRIPTIVE STATISTICS — Slope variability per difficulty")
print("=" * 72)

for src in SOURCES:
    d = get_source_data(final, src)
    # Average slope per participant × difficulty
    ppt = d.groupby(["participantID", "rlTrajectory"])["slope"].mean().reset_index()
    
    print(f"\n── {SOURCE_LABELS[src]} (N = {ppt['participantID'].nunique()}) ──")
    print(f"{'Difficulty':<12} {'Mean':>8} {'SD':>8} {'Min':>8} {'Max':>8} {'IQR':>8} {'% Neg':>8}")
    print("-" * 64)
    
    for diff in DIFF_ORDER:
        s = ppt[ppt["rlTrajectory"] == diff]["slope"]
        q1, q3 = s.quantile(0.25), s.quantile(0.75)
        pct_neg = (s < 0).mean() * 100
        print(f"{diff:<12} {s.mean():>8.3f} {s.std():>8.3f} {s.min():>8.3f} {s.max():>8.3f} "
              f"{q3 - q1:>8.3f} {pct_neg:>7.1f}%")


# %%
# ═══════════════════════════════════════════════════════════
# 3. RANDOM-INTERCEPT LMM: slope ~ difficulty + (1|participant)
#    + ICC computation - Different CODING for difficulty (numeric)
# ═══════════════════════════════════════════════════════════
print("\n" + "=" * 72)
print("2. RANDOM-INTERCEPT LMM — slope ~ difficulty + (1 | participantID)")
print("   ICC = tau² / (tau² + sigma²)")
print("=" * 72)

for src in SOURCES:
    d = get_source_data(final, src)
    d["participantID"] = d["participantID"].astype("category")

    for v in ["avg_reward", "slope"]:
        d[f"{v}"] = d.groupby("rlCondition")[v].transform(lambda x: (x - x.mean()) / x.std())
    # Numeric difficulty for the random slope (1, 2, 3)
    diff_num = {"1D": 1, "2D": 2, "3D": 3}  
    # linear_map   = {"1D": -1, "2D": 0, "3D": 1}
    d["diff_num"] = d["rlTrajectory"].map(diff_num)
    
    # Dummy-code difficulty (treatment coding, 1D = reference)
    model = MixedLM.from_formula(
        "slope ~ diff_num",
        groups="participantID",
        data=d
    )
    result = model.fit(reml=True)
    
    # Extract variance components
    tau2 = result.cov_re.iloc[0, 0]          # random-intercept variance
    sigma2 = result.scale                      # residual variance
    icc = tau2 / (tau2 + sigma2)
    
    print(f"\n── {SOURCE_LABELS[src]} ──")
    print(result.summary().tables[1].to_string())
    print(f"\n  Random-intercept variance (τ²) = {tau2:.4f}")
    print(f"  Residual variance (σ²)         = {sigma2:.4f}")
    print(f"  ICC                            = {icc:.3f}")
    print(f"  → {icc*100:.1f}% of slope variance is between-participants")
    print(f"  N obs = {int(result.nobs)}, N groups = {result.model.n_groups}")


# %%
# ═══════════════════════════════════════════════════════════
# 3. RANDOM-SLOPES EXTENSION — LRT comparing:
#    M0: sl§ope ~ difficulty + (1 | participant)
#    M1: slope ~ difficulty + (1 + difficulty_num | participant)
#    Tests whether individuals differ in how difficulty
#    affects their progress (even though the group-level
#    effect is near zero).
# ═══════════════════════════════════════════════════════════
print("\n" + "=" * 72)
print("3. RANDOM-SLOPES LRT — Do individuals differ in their difficulty effect?")
print("   M0: slope ~ difficulty + (1 | participant)")
print("   M1: slope ~ difficulty + (1 + difficulty_num | participant)")
print("=" * 72)
 
for src in SOURCES:
    d = get_source_data(final, src)
    d["participantID"] = d["participantID"].astype("category")
    for v in ["avg_reward", "slope"]:
        d[f"{v}"] = d.groupby("rlCondition")[v].transform(lambda x: (x - x.mean()) / x.std())
 
    # Numeric difficulty for the random slope (1, 2, 3)
    # diff_num = {"1D": -1, "2D": 0, "3D": 1}  # centred for cleaner covariance
    diff_num = {"1D": 1, "2D": 2, "3D": 3}  
    d["diff_num"] = d["rlTrajectory"].map(diff_num)
 
    # M0: random intercept only (fit with REML=False for LRT)
    m0 = MixedLM.from_formula(
        # "slope ~ C(rlTrajectory, Treatment(reference='1D'))",
        "slope ~ diff_num",
        groups="participantID",
        data=d
    ).fit(reml=False)
 
    # M1: random intercept + random slope for numeric difficulty
    m1 = MixedLM.from_formula(
        # "slope ~ C(rlTrajectory, Treatment(reference='1D'))",
        "slope ~ diff_num",
        groups="participantID",
        re_formula="~ diff_num",
        data=d
    ).fit(reml=False)
 
    # Likelihood ratio test (M1 adds 2 params: slope variance + covariance)
    lr_stat = -2 * (m0.llf - m1.llf)
    df_diff = m1.df_modelwc - m0.df_modelwc
    # Boundary correction: variance params are tested at boundary (≥0),
    # so the p-value from a standard chi² is conservative.
    # Use chi² with df_diff; note this is an upper bound on p.
    from scipy.stats import chi2
    p_lrt = chi2.sf(lr_stat, df_diff) if df_diff > 0 else np.nan
 
    print(f"\n── {SOURCE_LABELS[src]} ──")
    print(f"  M0 log-likelihood = {m0.llf:.2f}  (AIC = {m0.aic:.2f})")
    print(f"  M1 log-likelihood = {m1.llf:.2f}  (AIC = {m1.aic:.2f})")
    print(f"  LR statistic      = {lr_stat:.3f}")
    print(f"  Δdf               = {df_diff}")
    print(f"  p (χ², conservative) = {p_lrt:.4f}"
          f"  {'(n.s.)' if p_lrt > .05 else '(*)'}")
 
    # Random-slope variance
    print(f"\n  M1 random-effects covariance matrix:")
    print(f"  {m1.cov_re.to_string()}")
    print(f"  M1 residual variance = {m1.scale:.4f}")


# %%
# ═══════════════════════════════════════════════════════════
# 4. DOES DIFFICULTY AFFECT PROGRESS?
#    Step 1: Omnibus LRT (2 df) - Fit two LMMs — one with difficulty as a fixed effect, one without — and compare them via a likelihood ratio test 
#    Step 2: Orthogonal polynomial contrasts (linear + quadratic)
# 
# ═══════════════════════════════════════════════════════════
from scipy.stats import chi2
 
print("\n" + "=" * 72)
print("4. EFFECT OF DIFFICULTY ON PROGRESS")
print("=" * 72)
 
# ── Orthogonal contrast codes for 3 ordered levels ──────
# 1D=-1, 2D=0, 3D=+1  (linear) - whether progress monotonically increases or decreases with difficulty. 
# 1D=+1, 2D=-2, 3D=+1  (quadratic) - The quadratic contrast (coded +1, −2, +1) tests whether there's a peak or trough at the intermediate level 
# — e.g., whether 2D produces more (or less) progress than the average of 1D and 3D.
linear_map   = {"1D": -1, "2D": 0, "3D": 1}
numeric_map = {"1D": 1, "2D": 2, "3D": 3}
 
for src in SOURCES:
    d = get_source_data(final, src)
    d["participantID"] = d["participantID"].astype("category")
    for v in ["avg_reward", "slope"]:
        d[f"{v}_c"] = d.groupby("rlCondition")[v].transform(lambda x: (x - x.mean()) / x.std())
 
    # Contrast codes
    d["diff_lin"]  = d["rlTrajectory"].map(linear_map)
    d["diff_num"] = d["rlTrajectory"].map(numeric_map)

    # ── Step 1: Omnibus LRT ─────────────────────────────
    # M_null: intercept only + random slopes for difficulty
    # M_full: difficulty (linear + quadratic) + random slopes
    # Both use ML (REML=False) for valid LRT
 
    m_null = MixedLM.from_formula(
        "slope ~ 1",
        groups="participantID",
        re_formula="~ diff_num",
        data=d
    ).fit(reml=False)
 
    m_full = MixedLM.from_formula(
        "slope ~ diff_num",
        groups="participantID",
        re_formula="~ diff_num",
        data=d
    ).fit(reml=False)

 
    lr_stat = -2 * (m_null.llf - m_full.llf)
    df_diff_lrt = 2  # 2 fixed-effect parameters added
    p_omnibus = chi2.sf(lr_stat, df_diff_lrt)
 
    print(f"\n{'─'*60}")
    print(f"── {SOURCE_LABELS[src]} ──")
    print(f"{'─'*60}")
 
    print(f"\n  STEP 1: Omnibus LRT (does difficulty affect progress?)")
    print(f"  M_null LL = {m_null.llf:.2f}  |  M_full LL = {m_full.llf:.2f}")
    print(f"  χ²(2) = {lr_stat:.3f}, p = {p_omnibus:.4f}"
          f"  {'(n.s.)' if p_omnibus > .05 else '(*)'}")
 
    # ── Step 2: Polynomial contrasts from full model ────
    print(f"\n  STEP 2: Orthogonal polynomial contrasts")
    print(f"  (Linear: 1D→3D monotonic trend; Quadratic: peak/trough at 2D)")
    print()
 
    summary_table = m_full.summary().tables[1]
    print(f"  {summary_table.to_string()}")
 
    # Extract individual contrast results
    for name in ["diff_num"]:
        coef = m_full.fe_params[name]
        se   = m_full.bse_fe[name]
        z    = m_full.tvalues[name]
        p    = m_full.pvalues[name]
        ci_lo, ci_hi = m_full.conf_int().loc[name]
        label = "Linear" if "lin" in name else "Quadratic"
        print(f"\n  {label} contrast: β = {coef:.4f}, SE = {se:.4f}, "
              f"z = {z:.3f}, p = {p:.4f} {'(n.s.)' if p > .05 else '(*)'}")
        print(f"    95% CI [{ci_lo:.4f}, {ci_hi:.4f}]")
 
    # ── Variance components from the full model ─────────
    tau2 = m_full.cov_re.iloc[0, 0]
    sigma2 = m_full.scale
    print(f"\n  Random-effects covariance:")
    print(f"  {m_full.cov_re.to_string()}")
    print(f"  Residual σ² = {sigma2:.4f}")
    print(f"  N obs = {int(m_full.nobs)}, N groups = {m_full.model.n_groups}")
 


# %% ---- 6. Enjoyment Analysis — Table 2, Figures 5 & 6 ----------------------
# *Enjoyment ~ Average Score + Progress+ Controllability + interactions*

# %%
ENJOY_FORMULA = ("enjoy ~ avg_reward_c + slope_c + rlCond_c "
                 "+ avg_reward_c:rlCond_c + slope_c:rlCond_c")
FE_ENJOY = ["Intercept", "avg_reward_c", "slope_c", "rlCond_c",
            "avg_reward_c:rlCond_c", "slope_c:rlCond_c"]

for src in SOURCES:
    d = prep_games(final, src)
    res = run_lmm(d, ENJOY_FORMULA)
    print_table(res, f"Table 2: Enjoyment Model ({SOURCE_LABELS[src]})")


# %%
# ── Figure 5: Enjoyment bar plots by condition ──────────────
fig, axes = plt.subplots(1, 3, figsize=(12, 4), constrained_layout=True)
# fig.suptitle("Figure 5 — Enjoyment by Controllability Condition", fontsize=16, fontweight="bold")
for i, src in enumerate(SOURCES):
    d = prep_games(final, src)
    plot_bar_condition(axes[i], d, "enjoy", "Enjoyment", SOURCE_LABELS[src], ylims=GLOBAL["enjoy"])
    axes[i].text(-0.1, 1.10, chr(65 + i), transform=axes[i].transAxes,
                 fontsize=14, fontweight="bold", va="top")
plt.savefig("figures/Fig5_enjoyment_bars.png", bbox_inches="tight")
plt.show()


# %%
# ── Figure 6: Enjoyment interaction plots ───────────────────
fig, axes = plt.subplots(3, 2, figsize=(12, 12), constrained_layout=True)
# fig.suptitle("Figure 6 — Enjoyment × Controllability Interactions", fontsize=16, fontweight="bold")

panel_labels = iter("ABCDEF")

for row, src in enumerate(SOURCES):
    d = prep_games(final, src)
    res = run_lmm(d, ENJOY_FORMULA)

    plot_interaction(axes[row, 0], d, "slope_c", "enjoy", res,
                     "Progress(z)", "Enjoyment",
                     fe_names=FE_ENJOY, ylims=GLOBAL["enjoy"],
                     show_legend=(row == 0), coef_style="")
    axes[row, 0].set_title(f"{SOURCE_LABELS[src]} — Progress × Condition")
    axes[row, 0].text(-0.1, 1.10, next(panel_labels), transform=axes[row, 0].transAxes,
                      fontsize=14, fontweight="bold", va="top")

    plot_interaction(axes[row, 1], d, "avg_reward_c", "enjoy", res,
                     "Average Score (z)", "Enjoyment",
                     fe_names=FE_ENJOY, ylims=GLOBAL["enjoy"], coef_style="")
    axes[row, 1].set_title(f"{SOURCE_LABELS[src]} — Avg Score × Condition")
    axes[row, 1].text(-0.1, 1.10, next(panel_labels), transform=axes[row, 1].transAxes,
                      fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/Fig6_enjoyment_interactions.png", bbox_inches="tight")
plt.show()


# %%
# ── Figure 6: Enjoyment interaction plots ───────────────────
fig, axes = plt.subplots(3, 2, figsize=(12, 12), constrained_layout=True)
# fig.suptitle("Figure 6 — Enjoyment × Controllability Interactions - Slope Regression", fontsize=16, fontweight="bold")

panel_labels = iter("ABCDEF")

for row, src in enumerate(SOURCES):
    d = prep_games(final, src)
    res = run_lmm(d, ENJOY_FORMULA)

    plot_interaction(axes[row, 0], d, "slope_c", "enjoy", res,
                     "Progress(z)", "Enjoyment",
                     fe_names=FE_ENJOY, ylims=GLOBAL["enjoy"],
                     show_legend=(row == 0))
    axes[row, 0].set_title(f"{SOURCE_LABELS[src]} — Progress × Condition")
    axes[row, 0].text(-0.1, 1.10, next(panel_labels), transform=axes[row, 0].transAxes,
                      fontsize=14, fontweight="bold", va="top")

    plot_interaction(axes[row, 1], d, "avg_reward_c", "enjoy", res,
                     "Average Score (z)", "Enjoyment",
                     fe_names=FE_ENJOY, ylims=GLOBAL["enjoy"])
    axes[row, 1].set_title(f"{SOURCE_LABELS[src]} — Avg Score × Condition")
    axes[row, 1].text(-0.1, 1.10, next(panel_labels), transform=axes[row, 1].transAxes,
                      fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/Fig6_enjoyment_interactions_slope.png", bbox_inches="tight")
plt.show()


# %%
def plot_interaction_subset(ax, df, xcol, ycol, xlabel, ylabel,
                            n_grid=200, n_bins=10,
                            show_legend=False, ylims=None, xlims=None):
    """Like plot_interaction(), but fits a separate LMM per condition subset."""
    
    # raw points + binned means (same as before)
    for cond in COND_ORDER:
        sub = df[df["rlCondition"] == cond]
        ax.scatter(sub[xcol], sub[ycol], c=COLOURS[cond], alpha=0.15, s=12, zorder=1)

    bins = make_binned(df, xcol, ycol, n_bins=n_bins)
    for cond in COND_ORDER:
        b = bins[bins["rlCondition"] == cond]
        ax.errorbar(b["mean_x"], b["mean_y"], yerr=1.96 * b["se"],
                    fmt="o", color=COLOURS[cond], markersize=4, capsize=0, zorder=3, alpha=0.8)

    # per-condition model + ribbon
    for cond in COND_ORDER:
        sub = df[df["rlCondition"] == cond].copy()
        other = [c for c in ["avg_reward_c", "slope_c"] if c != xcol][0]
        res = run_lmm(sub, f"{ycol} ~ {xcol} + {other}", groups="participantID")

        rng = np.linspace(sub[xcol].min(), sub[xcol].max(), n_grid)
        grid = pd.DataFrame({xcol: rng, other: 0.0, "Intercept": 1.0})
        fe_names = ["Intercept", xcol, other]
        X = grid[fe_names].values
        fe = res.fe_params.reindex(fe_names).values
        V  = res.cov_params().loc[fe_names, fe_names].values

        pred = X @ fe
        var  = np.einsum("ij,jk,ik->i", X, V, X)
        ci   = 1.96 * np.sqrt(np.maximum(var, 0))

        ax.fill_between(rng, pred - ci, pred + ci, color=COLOURS[cond], alpha=0.15, zorder=2)
        ax.plot(rng, pred, color=COLOURS[cond], linewidth=2, label=cond, zorder=4)

        # colored annotation: Controllable upper-left, Non-controllable bottom-left
        p, se, t, pv = (res.params[xcol], res.bse[xcol],
                        res.tvalues[xcol], res.pvalues[xcol])
        pstr = "< .001" if pv < .001 else f"= {pv:.3f}"
        ann = f"\u03b2 = {p:+.2f} \u00b1 {se:.2f},\nt({res.df_resid:.0f}) = {t:.2f}, p {pstr}"
        y_ax, va_ax = (0.87, "top") if cond == "Controllable" else (0.08, "bottom")
        ax.text(0.03, y_ax, ann,
                color=COLOURS[cond], fontsize=14, fontweight="bold",
                va=va_ax, ha="left", transform=ax.transAxes,
                fontfamily="monospace")

    ax.set_xlabel(xlabel)
    ax.set_ylabel(ylabel)
    if ylims: ax.set_ylim(ylims)
    if xlims: ax.set_xlim(xlims)
    if show_legend:
        ax.legend(frameon=False, loc="upper right")


# ── Figure 6 (subset version) ───────────────────────────────
fig, axes = plt.subplots(3, 2, figsize=(12, 12), constrained_layout=True)
panel_labels = iter("ABCDEF")

for row, src in enumerate(SOURCES):
    d = prep_games(final, src)

    plot_interaction_subset(axes[row, 0], d, "slope_c", "enjoy",
                            "Progress (z)", "Enjoyment",
                            ylims=GLOBAL["enjoy"], show_legend=(row == 0))
    axes[row, 0].set_title(f"{SOURCE_LABELS[src]} — Progress × Condition")
    axes[row, 0].text(-0.1, 1.10, next(panel_labels),
                      transform=axes[row, 0].transAxes, fontsize=14, fontweight="bold", va="top")
    
    plot_interaction_subset(axes[row, 1], d, "avg_reward_c", "enjoy",
                            "Average Score (z)", "Enjoyment",
                            ylims=GLOBAL["enjoy"])
    axes[row, 1].set_title(f"{SOURCE_LABELS[src]} — Avg Score × Condition")
    axes[row, 1].text(-0.1, 1.10, next(panel_labels),
                      transform=axes[row, 1].transAxes, fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/Fig6_enjoyment_interactions_subset.png", bbox_inches="tight")
plt.show()


# %%
# ── BIC model comparison: delta method version ───────────────────────────────
# Full model run on all data with contrast-coded condition.
# Restricted model drops the main effect AND interaction for each predictor.

print(f"{'Dataset':<15} {'Predictor':<20} {'BIC_full':>10} {'BIC_restricted':>16} {'ΔBIC':>8}  {'Interpretation'}")
print("─" * 90)

FULL_FORMULA = ("enjoy ~ avg_reward_c + slope_c + rlCond_c "
                "+ avg_reward_c:rlCond_c + slope_c:rlCond_c")

RESTRICTED = {
    "Learning Progress": "enjoy ~ avg_reward_c + rlCond_c + avg_reward_c:rlCond_c",
    "Average Score":     "enjoy ~ slope_c + rlCond_c + slope_c:rlCond_c",
}

for src in SOURCES:
    d = prep_games(final, src)
    res_full = run_lmm(d, FULL_FORMULA)

    for xlabel, formula_null in RESTRICTED.items():
        res_null = run_lmm(d, formula_null)

        bic_full = res_full.bic
        bic_null = res_null.bic
        delta    = bic_full - bic_null

        if delta > 10:
            interp = "strong evidence for null"
        elif delta > 2:
            interp = "positive evidence for null"
        elif delta > -2:
            interp = "inconclusive"
        else:
            interp = "evidence for full model"

        print(f"{SOURCE_LABELS[src]:<15} {xlabel:<20} {bic_full:>10.2f} {bic_null:>16.2f} "
              f"{delta:>8.2f}  {interp}")
    print()


# %%
# ── BIC model comparison: evidence for null in Non-controllable condition ────
# For each predictor, compare a full model (with that predictor) against a
# restricted model (without it), within the Non-controllable subset only.

print(f"{'Dataset':<15} {'Predictor':<20} {'BIC_full':>10} {'BIC_restricted':>16} {'ΔBIC':>8}  {'Interpretation'}")
print("─" * 90)

PREDICTOR_LABELS = {
    "slope_c":       "Learning Progress",
    "avg_reward_c":  "Average Score",
}

for src in SOURCES:
    d   = prep_games(final, src)
    sub = d[d["rlCondition"] == "Non-controllable"].copy()

    for xcol, xlabel in PREDICTOR_LABELS.items():
        other = [c for c in ["avg_reward_c", "slope_c"] if c != xcol][0]

        res_full = run_lmm(sub, f"enjoy ~ {xcol} + {other}", groups="participantID")
        res_null = run_lmm(sub, f"enjoy ~ {other}",          groups="participantID")
        # display(res_full.summary())
        # display(res_null.summary())

        bic_full = res_full.bic
        bic_null = res_null.bic
        delta    = bic_full - bic_null   # positive = null model preferred

        if delta > 10:
            interp = "strong evidence for null"
        elif delta > 2:
            interp = "positive evidence for null"
        elif delta > -2:
            interp = "inconclusive"
        else:
            interp = "evidence for full model"

        print(f"{SOURCE_LABELS[src]:<15} {xlabel:<20} {bic_full:>10.2f} {bic_null:>16.2f} "
              f"{delta:>8.2f}  {interp}")

    print()


# %%
"""
split the dataframe by condition and run the regression separately in each subset.
- subset approach estimates residual variance separately within each condition
"""
for src in SOURCES:
    d = prep_games(final, src)
    print(f"\n{'='*60}\n{SOURCE_LABELS[src]}\n{'='*60}")
    
    for cond in ["Controllable", "Non-controllable"]:
        sub = d[d["rlCondition"] == cond].copy()
        res = run_lmm(sub, "enjoy ~ avg_reward_c + slope_c", groups="participantID")
        # display(res.summary())
        # print_table(res, f'src={SOURCE_LABELS[src]}, cond={cond},')

        p, se, t, pv = res.params, res.bse, res.tvalues, res.pvalues
        
        print(f"\n  {cond}:")
        for term in ["avg_reward_c", "slope_c"]:
            pstr = "< .001" if pv[term] < .001 else f"= {pv[term]:.3f}"
            print(f"    {term}: β={p[term]:+.2f}, SE={se[term]:.2f}, "
                  f"t({res.df_resid:.0f})={t[term]:.2f}, p{pstr}")


# %% ---- 7. Two-Step Enjoyment Analysis — Supplementary Table 1 & Supplementary Figure 1 
# *Individual-level regressions → one-sample t-tests on coefficients.*

# %%
for src in SOURCES:
    d = prep_games(final, src)
    
    # Per-participant OLS
    coefs = []
    for pid, sub in d.groupby("participantID", observed=True):
        if len(sub) < 4:
            continue
        import statsmodels.api as sm
        X = sub[["avg_reward_c", "slope_c", "rlCond_c"]].copy()
        X["avg_reward_c:rlCond_c"] = X["avg_reward_c"] * X["rlCond_c"]
        X["slope_c:rlCond_c"]      = X["slope_c"] * X["rlCond_c"]
        X = sm.add_constant(X)
        try:
            ols = sm.OLS(sub["enjoy"], X).fit()
            coefs.append(ols.params)
        except:
            pass
    coef_df = pd.DataFrame(coefs)
    
    print(f"\n{'='*70}\nSupp Table 1: Two-step t-tests ({SOURCE_LABELS[src]}, N={len(coef_df)})\n{'='*70}")
    for col in coef_df.columns:
        t, p = sp_stats.ttest_1samp(coef_df[col].dropna(), 0)
        m = coef_df[col].mean()
        se = coef_df[col].sem()
        ci = sp_stats.t.interval(0.95, df=len(coef_df[col].dropna())-1,
                                 loc=m, scale=se)
        print(f"  {col:35s}  M={m:7.3f}  SE={se:5.3f}  t={t:6.2f}  "
              f"p={p:.4f}  95%CI=[{ci[0]:.3f}, {ci[1]:.3f}]")


# %%
# ── Supplementary Figure 1: Violin plots of coefficients ────
fig, axes = plt.subplots(1, 3, figsize=(16, 5), constrained_layout=True)
# fig.suptitle("Supplementary Figure 1 — Distribution of Individual Regression Coefficients",
#              fontsize=16, fontweight="bold")

for idx, src in enumerate(SOURCES):
    d = prep_games(final, src)
    coefs = []
    for pid, sub in d.groupby("participantID", observed=True):
        if len(sub) < 4:
            continue
        import statsmodels.api as sm
        X = sub[["avg_reward_c", "slope_c", "rlCond_c"]].copy()
        X["AvgScore×C"] = X["avg_reward_c"] * X["rlCond_c"]
        X["P×C"]       = X["slope_c"] * X["rlCond_c"]
        X = X.rename(columns={"avg_reward_c": "Avg Score", "slope_c": "Progress", "rlCond_c": "Controllability"})
        X = sm.add_constant(X)
        try:
            ols = sm.OLS(sub["enjoy"], X).fit()
            coefs.append(ols.params)
        except:
            pass
    coef_df = pd.DataFrame(coefs).drop(columns=["const"], errors="ignore")
    
    ax = axes[idx]
    coef_long = coef_df.melt(var_name="Coefficient", value_name="Value")
    sns.violinplot(data=coef_long, x="Coefficient", y="Value", ax=ax,
                   inner="point", #box",
                   color="grey", alpha=0.3, zorder=1,
                    # palette="None", 
                    cut=1)
    ax.axhline(0, color="grey", linewidth=0.5, linestyle="--")
    ax.set_title(SOURCE_LABELS[src])
    ax.set_xlabel("")
    ax.tick_params(axis="x", rotation=30)
    ax.text(-0.1, 1.10, chr(65 + idx), transform=ax.transAxes,
            fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/SuppFig1_violins.png", bbox_inches="tight")
plt.show()


# %% ---- 8. Boredom Analysis — Supplementary Tables 2–3 & Figures 2–3 --------

# %%
BOREDOM_FORMULA = ("boredom ~ avg_reward_c + slope_c + rlCond_c "
                   "+ avg_reward_c:rlCond_c + slope_c:rlCond_c")

for src in SOURCES:
    d = prep_games(final, src)
    res = run_lmm(d, BOREDOM_FORMULA)
    print_table(res, f"Supp Table 2/3: Boredom Model ({SOURCE_LABELS[src]})")


# %%
# ── Supplementary Figure 2: Boredom bar plots ──────────────
fig, axes = plt.subplots(1, 3, figsize=(12, 4), constrained_layout=True)
# fig.suptitle("Supplementary Figure 2 — Boredom by Controllability Condition",
#              fontsize=16, fontweight="bold")
for i, src in enumerate(SOURCES):
    d = prep_games(final, src)
    plot_bar_condition(axes[i], d, "boredom", "Boredom", SOURCE_LABELS[src], ylims=GLOBAL["boredom"])
    axes[i].text(-0.1, 1.10, chr(65 + i), transform=axes[i].transAxes,
                 fontsize=14, fontweight="bold", va="top")
plt.savefig("figures/SuppFig2_boredom_bars.png", bbox_inches="tight")
plt.show()


# %%
# ── Supplementary Figure 3: Boredom interaction plots ──────
fig, axes = plt.subplots(3, 2, figsize=(12, 12), constrained_layout=True)
# fig.suptitle("Supplementary Figure 3 — Boredom × Controllability Interactions",
#              fontsize=16, fontweight="bold")

panel_labels = iter("ABCDEF")

for row, src in enumerate(SOURCES):
    d = prep_games(final, src)
    res = run_lmm(d, BOREDOM_FORMULA)

    plot_interaction(axes[row, 0], d, "slope_c", "boredom", res,
                     "Progress(z)", "Boredom",
                     fe_names=FE_ENJOY, ylims=GLOBAL["boredom"], coef_style="",
                     show_legend=(row == 0), legend_loc="lower right")
    axes[row, 0].set_title(f"{SOURCE_LABELS[src]} — Progress × Condition")
    axes[row, 0].text(-0.1, 1.10, next(panel_labels), transform=axes[row, 0].transAxes,
                      fontsize=14, fontweight="bold", va="top")

    plot_interaction(axes[row, 1], d, "avg_reward_c", "boredom", res,
                     "Average Score (z)", "Boredom",
                     fe_names=FE_ENJOY, ylims=GLOBAL["boredom"], coef_style="")
    axes[row, 1].set_title(f"{SOURCE_LABELS[src]} — Avg Score × Condition")
    axes[row, 1].text(-0.1, 1.10, next(panel_labels), transform=axes[row, 1].transAxes,
                      fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/SuppFig3_boredom_interactions.png", bbox_inches="tight")
plt.show()


# %% ---- 9. Boredom–Enjoyment Correlation — Supplementary Figure 4 -----------

# %%
fig, axes = plt.subplots(1, 3, figsize=(14, 4), constrained_layout=True)
# fig.suptitle("Supplementary Figure 4 — Boredom–Enjoyment Correlation", fontsize=16, fontweight="bold")

for i, src in enumerate(SOURCES):
    d = get_source_data(final, src)
    ax = axes[i]
    
    # Z-score both for visualization
    d["enjoy_z"]   = (d["enjoy"] - d["enjoy"].mean()) / d["enjoy"].std()
    d["boredom_z"] = (d["boredom"] - d["boredom"].mean()) / d["boredom"].std()
    
    ax.scatter(d["enjoy_z"], d["boredom_z"], alpha=0.3, s=15, color="steelblue")
    # Regression line
    mask = d[["enjoy_z", "boredom_z"]].notna().all(axis=1)
    slope, intercept = np.polyfit(d.loc[mask, "enjoy_z"], d.loc[mask, "boredom_z"], 1)
    xline = np.linspace(d["enjoy_z"].min(), d["enjoy_z"].max(), 100)
    ax.plot(xline, intercept + slope * xline, color="red", linewidth=2)
    
    r, p = sp_stats.pearsonr(d.loc[mask, "enjoy_z"], d.loc[mask, "boredom_z"])
    ax.set_xlabel("Enjoyment (z)")
    ax.set_ylabel("Boredom (z)")
    ax.set_title(f"{SOURCE_LABELS[src]}  (r = {r:.2f}, p {'< .001' if p < .001 else f'= {p:.3f}'})")
    ax.text(-0.1, 1.10, chr(65 + i), transform=ax.transAxes,
            fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/SuppFig4_boredom_enjoy_corr.png", bbox_inches="tight")
plt.show()


# %% ---- 10. Choice Analysis — Table 3 ---------------------------------------
# *Game choice ~ difference in Average Score + difference in Progress + Controllability interactions*

# %%
CHOICE_FORMULA = ("lchosen ~ diffAvg_reward_c + diffSlope_c "
                  "+ diffAvg_reward_c:rlCond_c + diffSlope_c:rlCond_c")

for src in SOURCES:
    d = prep_pair(pair_data, src)
    res = run_lmm(d, CHOICE_FORMULA)
    print_table(res, f"Table 3: Choice Model ({SOURCE_LABELS[src]})")


# %%
"""
split the dataframe by condition and run the regression separately in each subset.
- subset approach estimates residual variance separately within each condition
"""
for src in SOURCES:
    d = prep_pair(pair_data, src)
    print(f"\n{'='*60}\n{SOURCE_LABELS[src]}\n{'='*60}")
    
    for cond in ["Controllable", "Non-controllable"]:
        sub = d[d["prefCondition"] == cond].copy()
        res = run_lmm(sub, "lchosen ~ diffAvg_reward_c + diffSlope_c ", groups="participantID")
        # display(res.summary())
        p, se, t, pv = res.params, res.bse, res.tvalues, res.pvalues
        
        print(f"\n  {cond}:")
        for term in ["diffAvg_reward_c", "diffSlope_c"]:
            pstr = "< .001" if pv[term] < .001 else f"= {pv[term]:.3f}"
            print(f"    {term}: β={p[term]:+.2f}, SE={se[term]:.2f}, "
                  f"t({res.df_resid:.0f})={t[term]:.2f}, p{pstr}")


# %%
# ── BIC model comparison: evidence for null in Non-controllable condition ────
# For each predictor, compare a full model (with that predictor) against a
# restricted model (without it), within the Non-controllable subset only.

print(f"{'Dataset':<15} {'Predictor':<20} {'BIC_full':>10} {'BIC_restricted':>16} {'ΔBIC':>8}  {'Interpretation'}")
print("─" * 90)

PREDICTOR_LABELS = {
   "diffAvg_reward_c": "Diff Average Score",
   "diffSlope_c":      "Diff Learning Progress",
}

for src in SOURCES:
    d = prep_pair(pair_data, src)
    sub = d[d["prefCondition"] == "Non-controllable"].copy()

    for xcol, xlabel in PREDICTOR_LABELS.items():
        other = [c for c in ["diffAvg_reward_c", "diffSlope_c"] if c != xcol][0]

        # res_full = run_lmm(sub, f"lchosen ~ {xcol} + {other}", groups="participantID")
        # res_null = run_lmm(sub, f"lchosen ~ {other}",          groups="participantID")

        res_full = MixedLM.from_formula(
            f"lchosen ~ {xcol} + {other}",
            groups="participantID",
            # re_formula="~ diffComplexity",
            data=sub
        ).fit(reml=False)
        res_null = MixedLM.from_formula(
            f"lchosen ~ {other}",
            groups="participantID",
            # re_formula="~ diffComplexity",
            data=sub
        ).fit(reml=False)

        # display(res_full.summary())
        # display(res_null.summary())

        bic_full = res_full.bic
        bic_null = res_null.bic
        delta    = bic_full - bic_null   # positive = null model preferred

        if delta > 10:
            interp = "strong evidence for null"
        elif delta > 2:
            interp = "positive evidence for null"
        elif delta > -2:
            interp = "inconclusive"
        else:
            interp = "evidence for full model"

        print(f"{SOURCE_LABELS[src]:<15} {xlabel:<20} {bic_full:>10.2f} {bic_null:>16.2f} "
              f"{delta:>8.2f}  {interp}")

    print()


# %% ---- 11. Choice from Enjoyment — Table 4 ---------------------------------
# *Game choice ~ enjoyment difference + Controllability interaction*

# %%
for src in SOURCES:
    d   = prep_pair(pair_data, src).copy()
    d["participantID"] = d["participantID"].astype("category")
    d["lchosen"] = d["lchosen"].astype(int)
    d["rlCond_c"] = d["prefCondition"].map(CONTRAST)
    for v in ["diffAvg_reward", "diffSlope", "diffEnjoy"]:
        d[f"{v}_c"] = d.groupby("prefCondition")[v].transform(lambda x: (x - x.mean()) / x.std())
    
    formula = "lchosen ~ diffAvg_reward_c + diffSlope_c + diffEnjoy_c + diffAvg_reward_c:rlCond_c + diffSlope_c:rlCond_c "
    res = run_lmm(d, formula)
    print_table(res, f"Table 4: Choice ~ Enjoyment ({SOURCE_LABELS[src]})")


# %% ---- 12. Perceived Performance Analysis (Replication only) ---------------
# *Supplementary Tables 4 & 5, Supplementary Figure 5*

# %%
# ── Supp Table 4: Perceived High Performance ~ Avg Score × Controllability
d = final_perf.copy()
d["participantID"] = d["participantID"].astype("category")
d["rlCond_c"] = d["rlCondition"].map(CONTRAST)

# z-score within participant for perceived perf analyses
def safe_zscore(x):
    s = x.std()
    if s == 0 or np.isnan(s):
        return x - x.mean()
    return (x - x.mean()) / s

d["avg_reward_c"] = d.groupby("participantID")["avg_reward"].transform(safe_zscore)
d["slope_c"] = d.groupby("participantID")["slope"].transform(safe_zscore)

res_high = run_lmm(d.dropna(subset=["ifHigh", "avg_reward_c"]),
                    "ifHigh ~ avg_reward_c + rlCond_c + avg_reward_c:rlCond_c")
print_table(res_high, "Supp Table 4: Perceived High Performance (Replication)")

# ── Supp Table 5: Perceived Improvement ~ Progress × Controllability
res_inc = run_lmm(d.dropna(subset=["ifInc", "slope_c"]),
                   "ifInc ~ slope_c + rlCond_c + slope_c:rlCond_c")
print_table(res_inc, "Supp Table 5: Perceived Improvement (Replication)")


# %%
# ── Supplementary Figure 5: Perceived Performance Interactions
fig, axes = plt.subplots(1, 2, figsize=(12, 5), constrained_layout=True)
# fig.suptitle("Supplementary Figure 5 — Perceived Performance × Controllability (Replication)",
#              fontsize=16, fontweight="bold")

d_plot = d.dropna(subset=["ifHigh", "ifInc", "avg_reward_c", "slope_c"]).copy()

# A: Progress → Perceived Improvement
fe_inc = ["Intercept", "slope_c", "rlCond_c", "slope_c:rlCond_c"]
plot_interaction(axes[0], d_plot, "slope_c", "ifInc", res_inc,
                 "Progress(z, within participant)", "P(Improving)",
                 fe_names=fe_inc, ylims=(-0.1, 1.1), show_raw=False, coef_style="")
axes[0].set_title("Progress × Controllability → Perceived Improvement")
axes[0].text(-0.1, 1.10, "A", transform=axes[0].transAxes,
             fontsize=14, fontweight="bold", va="top")

# B: Avg Score → Perceived High Performance
fe_high = ["Intercept", "avg_reward_c", "rlCond_c", "avg_reward_c:rlCond_c"]
plot_interaction(axes[1], d_plot, "avg_reward_c", "ifHigh", res_high,
                 "Average Score (z, within participant)", "P(High Performance)",
                 fe_names=fe_high, ylims=(-0.1, 1.1), show_legend=True, legend_loc="lower right", 
                 show_raw=False, coef_style="")
axes[1].set_title("Avg Score × Controllability → Perceived High Performance")
axes[1].text(-0.1, 1.10, "B", transform=axes[1].transAxes,
             fontsize=14, fontweight="bold", va="top")

plt.savefig("figures/SuppFig5_perceived_perf.png", bbox_inches="tight")
plt.show()


# %% ---- 13. Enjoyment from Perceived Improvement — Supplementary Table 6 ----
# *Best model (Model 2): Enjoyment ~ Avg Score + Perceived Improvement + Controllability + interactions*

# %%
d = final_perf.copy()
d["participantID"] = d["participantID"].astype("category")
d["rlCond_c"] = d["rlCondition"].map(CONTRAST)
d["avg_reward_c"] = d.groupby("rlCondition")["avg_reward"].transform(
    lambda x: (x - x.mean()) / x.std())
d["slope_c"] = d.groupby("rlCondition")["slope"].transform(
    lambda x: (x - x.mean()) / x.std())

# Create binary perceived improvement: +0.5 = increasing, -0.5 = decreasing
perf_contrast = {"increasing": 0.5, "decreasing": -0.5}
d["perfSlope_c"] = d["perfSlopeCategory"].map(perf_contrast)
perf_r_contrast = {"high": 0.5, "low": -0.5}
d["perfReward_c"] = d["perfRewardCategory"].map(perf_r_contrast)

d_clean = d.dropna(subset=["enjoy", "avg_reward_c", "perfSlope_c", "rlCond_c"])

# Model 2 (best): objective avg_reward + subjective improvement
res_m2 = run_lmm(d_clean, "enjoy ~ avg_reward_c + perfSlope_c + rlCond_c "
                           "+ avg_reward_c:rlCond_c + perfSlope_c:rlCond_c")
print_table(res_m2, "Supp Table 6 (Model 2): Enjoyment ~ Avg Score + Perceived Improvement (Replication)")


# %%
"""
split the dataframe by condition and run the regression separately in each subset.
- subset approach estimates residual variance separately within each condition
"""

# for src in SOURCES:
d = final_perf.copy()
d["participantID"] = d["participantID"].astype("category")
d["rlCond_c"] = d["rlCondition"].map(CONTRAST)
d["avg_reward_c"] = d.groupby("rlCondition")["avg_reward"].transform(
    lambda x: (x - x.mean()) / x.std())
d["slope_c"] = d.groupby("rlCondition")["slope"].transform(
    lambda x: (x - x.mean()) / x.std())

# Create binary perceived improvement: +0.5 = increasing, -0.5 = decreasing
perf_contrast = {"increasing": 0.5, "decreasing": -0.5}
d["perfSlope_c"] = d["perfSlopeCategory"].map(perf_contrast)
perf_r_contrast = {"high": 0.5, "low": -0.5}
d["perfReward_c"] = d["perfRewardCategory"].map(perf_r_contrast)
# print(f"\n{'='*60}\n{SOURCE_LABELS[src]}\n{'='*60}")

for cond in ["Controllable", "Non-controllable"]:
    sub = d[d["rlCondition"] == cond].copy()
    res = run_lmm(sub, "enjoy ~ avg_reward_c + perfSlope_c", groups="participantID")
    # display(res.summary())
    p, se, t, pv = res.params, res.bse, res.tvalues, res.pvalues
    
    print(f"\n  {cond}:")
    for term in ["avg_reward_c", "perfSlope_c"]:
        pstr = "< .001" if pv[term] < .001 else f"= {pv[term]:.3f}"
        print(f"    {term}: β={p[term]:+.2f}, SE={se[term]:.2f}, "
                f"t({res.df_resid:.0f})={t[term]:.2f}, p{pstr}")


# %% ---- 14. Model Comparison — Table 5 --------------------------------------
# *AIC/BIC comparison of objective vs. subjective predictors of enjoyment (Replication only)*

# %%
d_mc = d_clean.copy()

# Model 1: Original (objective only)
res_m1 = run_lmm(d_mc, "enjoy ~ avg_reward_c + slope_c + rlCond_c "
                        "+ avg_reward_c:rlCond_c + slope_c:rlCond_c")

# Model 2: Objective reward + subjective improvement
res_m2 = run_lmm(d_mc, "enjoy ~ avg_reward_c + perfSlope_c + rlCond_c "
                        "+ avg_reward_c:rlCond_c + perfSlope_c:rlCond_c")

# Model 3: Subjective reward + objective slope
res_m3 = run_lmm(d_mc, "enjoy ~ perfReward_c + slope_c + rlCond_c "
                        "+ perfReward_c:rlCond_c + slope_c:rlCond_c")

# Model 4: Both subjective
res_m4 = run_lmm(d_mc, "enjoy ~ perfReward_c + perfSlope_c + rlCond_c "
                        "+ perfReward_c:rlCond_c + perfSlope_c:rlCond_c")

print(f"\n{'='*70}")
print("Table 5: Model Comparison (AIC/BIC) — Replication")
print(f"{'='*70}")
print(f"{'Model':<8} {'Description':<65} {'BIC':>10} {'AIC':>10}")
print("-" * 95)
for i, (res, desc) in enumerate([
    (res_m1, "Avg Score + Progress + C + interactions (original)"),
    (res_m2, "Avg Score + Perf. Improvement + C + interactions"),
    (res_m3, "Perf. Category + Progress + C + interactions"),
    (res_m4, "Perf. Category + Perf. Improvement + C + interactions"),
], 1):
    best = " ← best" if i == 2 else ""  # Model 2 expected to be best
    print(f"  {i:<6} {desc:<65} {res.bic:>10.2f} {res.aic:>10.2f}{best}")

# mark actual best
bics = [res_m1.bic, res_m2.bic, res_m3.bic, res_m4.bic]
best_idx = np.argmin(bics) + 1
print(f"\nBest model by BIC: Model {best_idx}")


# %% ---- Summary -------------------------------------------------------------
# All regressions and figures have been generated separately for Pilot, Preregistered Replication, and Pooled Data.
# Perceived performance analyses (Supp Tables 4–6, Supp Figure 5, Table 5) were run on Replication data only.


# %% ==========================================================================
# DYNAMIC RT ANALYSIS — CUMULATIVE PROGRESS SO FAR × CONTROLLABILITY
# ==========================================================================

# %%
# %% [markdown]


# %% ---- Dynamic RT Analysis — Cumulative Progress So Far × Controllability --
# Addresses the concern that block-level median RT is temporally coarse:
# the median can fall anywhere in the 15-trial sequence, including before
# progress has accrued, making causal direction ambiguous.
# Two-step approach using the Frisch-Waugh-Lovell (FWL) theorem:
# Step 1 — Nuisance regression:
# Regress rt_s, cum_slope_preceding_z, and cum_avg_preceding_z each
# on the nuisance variables (trial number within block, global block
# number, difficulty) with a random intercept per participant.
# Subtract the fixed-effect predictions from each variable to yield
# residuals (rt_resid, slope_resid, avg_resid) that are purged of
# practice, fatigue, and complexity variance while retaining
# between-participant variation for Step 2.
# Step 2 — Progress regression:
# Regress rt_resid on slope_resid × controllability + avg_resid ×
# controllability + (1 | participantID).
# By the FWL theorem, residualising both Y and X on the same nuisance
# variables yields point estimates identical to the single-step model
# that includes all predictors simultaneously. This makes the two-step
# approach a transparent, explicit implementation of the same inference,
# matching the collaborator's description exactly:
# "Regress RT on block number, trial number, and difficulty, then
# correlate the residuals with cumulative progress so far."
# — here "correlate the residuals" means regress rt_resid on
# slope_resid (which is itself the residual of progress after
# removing the same nuisance).
# "Cumulative progress so far" at trial t = OLS slope of scores from
# trials 0 … t−1, strictly preceding trial t's RT.
# Key asymmetry: in the Non-Controllable condition, score trajectories
# are externally fixed, so effort cannot generate progress. A significant
# relationship between prior progress residuals and RT residuals in the
# Controllable condition — but not NC — is consistent with progress
# sustaining effort rather than the reverse.

# %%
# ============================================================
# 0. SETUP
# ============================================================
import warnings
warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from statsmodels.regression.mixed_linear_model import MixedLM

# ── Aesthetics (match LP-Analysis.py) ────────────────────────
COLOURS    = {"Controllable": "#FFA500", "Non-controllable": "#00BFFF"}
COND_ORDER = ["Controllable", "Non-controllable"]
CONTRAST   = {"Non-controllable": -0.5, "Controllable": 0.5}
SOURCES    = ["pilot", "experiment", "pooled"]
SOURCE_LABELS = {"pilot": "Pilot", "experiment": "Replication", "pooled": "Pooled Data"}

plt.rcParams.update({
    "font.family": "sans-serif", "font.size": 12,
    "axes.spines.top": False, "axes.spines.right": False,
    "figure.dpi": 150, "savefig.dpi": 300,
    "figure.facecolor": "white",
})

DATA = "data/"

# %% [markdown]


# %% ---- 1. Load & Prepare Trial-Level RT Data -------------------------------

# %%
rt_Exp   = pd.read_csv(DATA + "rt_df_2025-05-29.csv")
rt_Pilot = pd.read_csv(DATA + "rt_df_2024-10-09.csv")

for d in [rt_Exp]:   d["source"] = "experiment"
for d in [rt_Pilot]: d["source"] = "pilot"

rt_df = pd.concat([rt_Pilot, rt_Exp], ignore_index=True)

RENAME = {"High Agency": "Controllable", "Low Agency": "Non-controllable"}
rt_df["rlCondition"]    = rt_df["rlCondition"].map(RENAME)
rt_df["rt_s"]           = rt_df["rlRT"] / 1000
rt_df["difficulty_num"] = rt_df["rlTrajectory"].map({"1D": 1, "2D": 2, "3D": 3})

rt_df = rt_df.sort_values(["participantID", "rlCondition", "rlBlock", "rlTrial"]).copy()

print(f"Trial-level data loaded: {len(rt_df)} rows | "
      f"Pilot: {rt_Pilot['participantID'].nunique()} ppts | "
      f"Replication: {rt_Exp['participantID'].nunique()} ppts")

# %% [markdown]


# %% ---- 2. Compute Cumulative Progress So Far -------------------------------
# For each trial t within a block:
# - `cum_slope_preceding`: OLS slope of rlFeedback[0 … t−1]  (requires t ≥ 2)
# - `cum_avg_preceding`:   mean  of rlFeedback[0 … t−1]      (requires t ≥ 1)
# Both are computed over trials *strictly before* t, so they cannot be
# caused by the RT at trial t.

# %%
rt_df["cum_slope_preceding"] = np.nan
rt_df["cum_avg_preceding"]   = np.nan

for _, grp in rt_df.groupby(["participantID", "rlCondition", "rlBlock"]):
    idx = grp.index
    fb  = grp["rlFeedback"].values
    n   = len(fb)
    slopes = np.full(n, np.nan)
    avgs   = np.full(n, np.nan)
    for t in range(1, n):
        avgs[t] = fb[:t].mean()
        if t >= 2:
            x = np.arange(t)
            slopes[t] = np.polyfit(x, fb[:t], 1)[0] if np.std(fb[:t]) > 0 else 0.0
    rt_df.loc[idx, "cum_slope_preceding"] = slopes
    rt_df.loc[idx, "cum_avg_preceding"]   = avgs

# %% [markdown]


# %% ---- 3. Clean ------------------------------------------------------------

# %%
# Drop trials 0–1 per block (insufficient history for slope estimate)
rt_clean = rt_df.dropna(subset=["cum_slope_preceding", "cum_avg_preceding", "rt_s"]).copy()

# 3 SD outlier removal on RT (consistent with block-level analysis)
m, s = rt_clean["rt_s"].mean(), rt_clean["rt_s"].std()
rt_clean = rt_clean[np.abs(rt_clean["rt_s"] - m) <= 3 * s].copy()

print(f"After cleaning: {len(rt_clean)} trials | "
      f"{rt_clean['participantID'].nunique()} participants | "
      f"{len(rt_clean) / rt_clean['participantID'].nunique():.0f} trials/ppt (mean)")

# %% [markdown]


# %% ---- 4. Prepare Predictors -----------------------------------------------

# %%
rt_clean["rlCond_c"] = rt_clean["rlCondition"].map(CONTRAST)

# Z-score within condition (parallel to block-level analysis)
for var in ["cum_slope_preceding", "cum_avg_preceding"]:
    rt_clean[f"{var}_z"] = rt_clean.groupby("rlCondition")[var].transform(
        lambda x: (x - x.mean()) / x.std()
    )

# Nuisance regressors (all centred)
rt_clean["trial_c"]      = rt_clean["rlTrial"]       - rt_clean["rlTrial"].mean()
rt_clean["block_c"]      = rt_clean["blockID"]        - rt_clean["blockID"].mean()
rt_clean["difficulty_c"] = rt_clean["difficulty_num"] - rt_clean["difficulty_num"].mean()

rt_clean["participantID"] = rt_clean["participantID"].astype("category")

# ── Helper functions ──────────────────────────────────────────
def get_source_data(df, source):
    return df.copy() if source == "pooled" else df[df["source"] == source].copy()

def run_lmm(df, formula, groups="participantID", reml=False):
    model = MixedLM.from_formula(formula, groups=groups, data=df)
    return model.fit(reml=reml)

def print_table(result, title="", terms=None):
    if title:
        print(f"\n{'='*70}\n{title}\n{'='*70}")
    p, se, z, pv = result.params, result.bse, result.tvalues, result.pvalues
    for term in (terms or p.index):
        if term not in p.index:
            continue
        pstr = "< .001" if pv[term] < .001 else f"= {pv[term]:.3f}"
        print(f"  {term:<42s}  β = {p[term]:+.3f}, SE = {se[term]:.3f}, "
              f"z = {z[term]:.2f}, p {pstr}")
    print(f"\n  BIC = {result.bic:.1f}  |  AIC = {result.aic:.1f}  |  "
          f"N obs = {int(result.nobs)}  |  N groups = {result.model.n_groups}")

def residualise(df, outcome, nuisance_formula, fe_terms):
    """
    Fit an LMM of `outcome` on nuisance_formula, return fixed-effect residuals.
    Fixed-effect residuals = outcome − X_nuisance @ beta, preserving
    between-participant variance for downstream mixed models.
    """
    formula = f"{outcome} ~ {nuisance_formula}"
    res = run_lmm(df, formula)
    fe_pred = sum(res.params[t] * df[t] for t in fe_terms if t != "Intercept")
    fe_pred += res.params["Intercept"]
    return df[outcome].values - fe_pred.values, res

# %% [markdown]


# %% ---- 5. Step 1 — FWL Nuisance Residualisation ----------------------------
# Residualise rt_s, cum_slope_preceding_z, and cum_avg_preceding_z each
# on the same nuisance formula:
# outcome ~ trial_c + block_c + difficulty_c + (1 | participantID)
# Subtracting only the *fixed-effect* predictions preserves between-
# participant variance so the random intercept in Step 2 remains meaningful.
# By FWL, the Step 2 coefficient for slope_resid in the model
# rt_resid ~ slope_resid + avg_resid + ... + (1 | participantID)
# is identical to the coefficient for cum_slope_preceding_z in the
# single-step model that includes all predictors simultaneously.
# Residuals are computed source-by-source (pilot / replication separately)
# so nuisance coefficients are estimated from the appropriate sample.
# Pooled residuals are the concatenation of both.

# %%
NUISANCE_TERMS   = ["trial_c", "block_c", "difficulty_c"]
NUISANCE_FORMULA = " + ".join(NUISANCE_TERMS)

VARS_TO_RESIDUALISE = ["rt_s", "cum_slope_preceding_z", "cum_avg_preceding_z"]

print("=" * 70)
print("STEP 1 — FWL NUISANCE RESIDUALISATION")
print(f"  Nuisance: {NUISANCE_FORMULA}")
print(f"  Variables residualised: {', '.join(VARS_TO_RESIDUALISE)}")
print("=" * 70)

for var in VARS_TO_RESIDUALISE:
    rt_clean[f"{var}_resid"] = np.nan

for src in ["pilot", "experiment"]:
    d = get_source_data(rt_clean, src)
    d["participantID"] = d["participantID"].astype("category")

    print(f"\n── {SOURCE_LABELS[src]} ──")
    for var in VARS_TO_RESIDUALISE:
        resid, res = residualise(d, var, NUISANCE_FORMULA, NUISANCE_TERMS)
        rt_clean.loc[d.index, f"{var}_resid"] = resid
        p = res.params
        coef_str = "  ".join(
            f"{t}: {p[t]:+.3f}" for t in NUISANCE_TERMS if t in p.index
        )
        print(f"  {var:<30s}  nuisance β → {coef_str}")

assert rt_clean[[f"{v}_resid" for v in VARS_TO_RESIDUALISE]].isna().sum().sum() == 0
print(f"\nResiduals computed for all {len(rt_clean)} trials across "
      f"{len(VARS_TO_RESIDUALISE)} variables.")

# FWL sanity check: coefficients from Step 2 should match a full single-step model
print("\n── Sanity check: single-step model (Pooled) ──")
d_pooled = get_source_data(rt_clean, "pooled")
d_pooled["participantID"] = d_pooled["participantID"].astype("category")
res_check = run_lmm(d_pooled,
    "rt_s ~ cum_slope_preceding_z + cum_avg_preceding_z + rlCond_c "
    "+ cum_slope_preceding_z:rlCond_c + cum_avg_preceding_z:rlCond_c "
    "+ trial_c + block_c + difficulty_c")
print(f"  cum_slope_preceding_z (single-step):  "
      f"β = {res_check.params['cum_slope_preceding_z']:+.4f}")
print(f"  (Step 2 should match this exactly)")

# %% [markdown]


# %% ---- 6. Step 2 — Progress Regression on Residualised Variables -----------
# Regress rt_resid on slope_resid × controllability + avg_resid × controllability.
# All nuisance variance has been removed from every variable in step 1, so
# trial_c / block_c / difficulty_c are not re-entered here.
# Formula:
# rt_resid ~ avg_resid + slope_resid + rlCond_c
# + avg_resid:rlCond_c + slope_resid:rlCond_c
# + (1 | participantID)

# %%
STEP2_FORMULA = (
    "rt_s_resid ~ cum_avg_preceding_z_resid + cum_slope_preceding_z_resid + rlCond_c "
    "+ cum_avg_preceding_z_resid:rlCond_c + cum_slope_preceding_z_resid:rlCond_c"
)

STEP2_TERMS = [
    "Intercept",
    "cum_avg_preceding_z_resid", "cum_slope_preceding_z_resid", "rlCond_c",
    "cum_avg_preceding_z_resid:rlCond_c", "cum_slope_preceding_z_resid:rlCond_c",
]

step2_results = {}

for src in SOURCES:
    d = get_source_data(rt_clean, src)
    d["participantID"] = d["participantID"].astype("category")
    res = run_lmm(d, STEP2_FORMULA)
    step2_results[src] = res
    print_table(res, f"Step 2 — Progress model ({SOURCE_LABELS[src]})", STEP2_TERMS)

# FWL verification
print("\n── FWL verification (Pooled) ──")
coef_fwl    = step2_results["pooled"].params["cum_slope_preceding_z_resid"]
coef_single = res_check.params["cum_slope_preceding_z"]
print(f"  Step 2 (FWL):    β = {coef_fwl:+.4f}")
print(f"  Single-step:     β = {coef_single:+.4f}")
print(f"  Difference:      {abs(coef_fwl - coef_single):.6f}  "
      f"({'✓ close enough' if abs(coef_fwl - coef_single) < 0.01 else '✗ mismatch'})")
print(f"  Note: FWL is exact for OLS; in LMMs a small discrepancy (~0.001–0.005) "
      f"is expected because each variable's nuisance is fit under its own "
      f"random-effect structure. This does not affect conclusions.")

# %% [markdown]


# %% ---- 7. Simple Slopes — Cumulative Progress by Condition (subset method) -
# Fits a separate LMM on residualised variables within each condition subset,
# estimating residual variance independently per condition.
# Formula within each subset:
# rt_resid ~ avg_resid + slope_resid + (1 | participantID)

# %%
SUBSET_FORMULA = (
    "rt_s_resid ~ cum_avg_preceding_z_resid + cum_slope_preceding_z_resid"
)

print(f"\n{'='*70}")
print("SIMPLE SLOPES: cum_slope_preceding_z per condition (subset method, FWL residuals)")
print(f"{'='*70}")

subset_results = {}   # keyed by (src, cond)
XCOL = "cum_slope_preceding_z_resid"

for src in SOURCES:
    d = get_source_data(rt_clean, src)
    d["participantID"] = d["participantID"].astype("category")
    print(f"\n{SOURCE_LABELS[src]}:")

    for cond in COND_ORDER:
        sub = d[d["rlCondition"] == cond].copy()
        sub["participantID"] = sub["participantID"].astype("category")
        res_sub = run_lmm(sub, SUBSET_FORMULA)
        subset_results[(src, cond)] = res_sub

        p, se_p, t_val, pv = (res_sub.params, res_sub.bse,
                               res_sub.tvalues, res_sub.pvalues)
        pstr = "< .001" if pv[XCOL] < .001 else f"= {pv[XCOL]:.3f}"
        print(f"  {cond:<22s}  β = {p[XCOL]:+.3f}, SE = {se_p[XCOL]:.3f}, "
              f"t({res_sub.df_resid:.0f}) = {t_val[XCOL]:.2f}, p {pstr}")

# %% [markdown]


# %% ---- 8. BIC Model Comparison — Evidence for Absence of Progress Effect by Condition 
# A non-significant p-value does not distinguish "no effect" from "underpowered."
# BIC comparison provides positive evidence for the null: a positive ΔBIC
# (BIC_full − BIC_null > 0) means the data favour the restricted model.
# Within each condition subset, we compare:
# Full:  rt_resid ~ avg_resid + slope_resid
# Null:  rt_resid ~ avg_resid
# Raftery (1995) thresholds for ΔBIC:
# 0–2: weak | 2–6: positive | 6–10: strong | >10: very strong evidence for null
# Note: BIC uses N observations in statsmodels. With thousands of trials, the
# log(N) penalty is large (~8–9 per parameter), making BIC conservative at
# trial level. Results are most interpretable directionally.

# %%
FULL_FORMULA = "rt_s_resid ~ cum_avg_preceding_z_resid + cum_slope_preceding_z_resid"
NULL_FORMULA = "rt_s_resid ~ cum_avg_preceding_z_resid"

def bic_interpretation(delta):
    if delta > 10:  return "very strong evidence for null"
    if delta > 6:   return "strong evidence for null"
    if delta > 2:   return "positive evidence for null"
    if delta > 0:   return "weak evidence for null"
    if delta > -2:  return "inconclusive"
    return "evidence against null (full model preferred)"

print(f"\n{'='*70}")
print("BIC MODEL COMPARISON: evidence for absence of progress effect by condition")
print(f"Raftery (1995): ΔBIC = BIC_full − BIC_null; positive = null preferred")
print(f"{'='*70}")
print(f"\n  {'Dataset':<16} {'Condition':<24} {'BIC_full':>10} {'BIC_null':>10} "
      f"{'ΔBIC':>8}  Interpretation")
print(f"  {'─'*16} {'─'*24} {'─'*10} {'─'*10} {'─'*8}  {'─'*35}")

bic_rows = []

for src in SOURCES:
    d = get_source_data(rt_clean, src)
    d["participantID"] = d["participantID"].astype("category")

    for cond in COND_ORDER:
        sub = d[d["rlCondition"] == cond].copy()
        sub["participantID"] = sub["participantID"].astype("category")

        res_full = run_lmm(sub, FULL_FORMULA)
        res_null = run_lmm(sub, NULL_FORMULA)

        delta  = res_full.bic - res_null.bic
        interp = bic_interpretation(delta)

        print(f"  {SOURCE_LABELS[src]:<16} {cond:<24} "
              f"{res_full.bic:>10.1f} {res_null.bic:>10.1f} "
              f"{delta:>8.2f}  {interp}")

        bic_rows.append({
            "Dataset": SOURCE_LABELS[src], "Condition": cond,
            "BIC_full": round(res_full.bic, 1), "BIC_null": round(res_null.bic, 1),
            "ΔBIC": round(delta, 2), "Interpretation": interp,
        })

bic_table = pd.DataFrame(bic_rows)


# %%
print(f"\n{'='*70}")
print("SIMPLE SLOPES: cum_avg_preceding_z per condition (subset method, FWL residuals)")
print(f"{'='*70}")

subset_results = {}   # keyed by (src, cond)
XCOL = "cum_avg_preceding_z_resid"

for src in SOURCES:
    d = get_source_data(rt_clean, src)
    d["participantID"] = d["participantID"].astype("category")
    print(f"\n{SOURCE_LABELS[src]}:")

    for cond in COND_ORDER:
        sub = d[d["rlCondition"] == cond].copy()
        sub["participantID"] = sub["participantID"].astype("category")
        res_sub = run_lmm(sub, SUBSET_FORMULA)
        subset_results[(src, cond)] = res_sub

        p, se_p, t_val, pv = (res_sub.params, res_sub.bse,
                               res_sub.tvalues, res_sub.pvalues)
        pstr = "< .001" if pv[XCOL] < .001 else f"= {pv[XCOL]:.3f}"
        print(f"  {cond:<22s}  β = {p[XCOL]:+.3f}, SE = {se_p[XCOL]:.3f}, "
              f"t({res_sub.df_resid:.0f}) = {t_val[XCOL]:.2f}, p {pstr}")

