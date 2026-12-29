from math import isclose


def forward(x):
    """Return the intermediate values for y=(2x+1)^2+(2x+1)."""
    u = 2 * x + 1
    a = u**2
    b = u
    y = a + b
    return u, a, b, y


def chain_rule_derivative(x):
    """Apply the chain rule at the actual forward-pass values."""
    u, a, b, y = forward(x)

    # y=a+b, so each branch contributes its local derivative to u.
    dy_da = 1.0
    da_du = 2.0 * u
    dy_db = 1.0
    db_du = 1.0

    upper_contribution = dy_da * da_du
    lower_contribution = dy_db * db_du
    dy_du = upper_contribution + lower_contribution

    du_dx = 2.0
    dy_dx = dy_du * du_dx

    return {
        "u": u,
        "a": a,
        "b": b,
        "y": y,
        "upper_contribution": upper_contribution,
        "lower_contribution": lower_contribution,
        "dy_du": dy_du,
        "du_dx": du_dx,
        "dy_dx": dy_dx,
    }


def whole_function(x):
    """Evaluate the composite function directly, without derivative values."""
    u = 2 * x + 1
    return u**2 + u


def central_difference(function, x, h=1e-5):
    """Approximate f'(x) with the symmetric central-difference formula."""
    return (function(x + h) - function(x - h)) / (2 * h)


x = 1.0
result = chain_rule_derivative(x)
numerical_derivative = central_difference(whole_function, x)

print(f"x={x:g}, u={result['u']:g}, a={result['a']:g}, b={result['b']:g}, y={result['y']:g}")
print(f"上路贡献={result['upper_contribution']:g}")
print(f"下路贡献={result['lower_contribution']:g}")
print(f"共享节点完整贡献 dy/du={result['dy_du']:g}")
print(f"链式法则 dy/dx={result['dy_dx']:g}")
print(f"中心差分={numerical_derivative:.12f}")
print(f"绝对误差={abs(numerical_derivative - result['dy_dx']):.3e}")

assert result["u"] == 3.0
assert result["a"] == 9.0
assert result["b"] == 3.0
assert result["y"] == 12.0
assert result["upper_contribution"] == 6.0
assert result["lower_contribution"] == 1.0
assert result["dy_du"] == 7.0
assert result["dy_dx"] == 14.0
assert isclose(numerical_derivative, result["dy_dx"], rel_tol=1e-9, abs_tol=1e-9)
print("验证通过")
