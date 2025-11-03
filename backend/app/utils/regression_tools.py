import numpy as np
import statsmodels.api as sm

def ols_hedge_ratio(y, x):
    x = sm.add_constant(x)
    model = sm.OLS(y, x).fit()
    return float(model.params[1]), model
