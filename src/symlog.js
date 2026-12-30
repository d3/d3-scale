import {linearish} from "./linear.js";
import {copy, transformer} from "./continuous.js";
import {initRange} from "./init.js";

function transformSymlog(c, offset) {
  if (offset === 0) {
    return function(x) {
      return Math.sign(x) * Math.log1p(Math.abs(x / c));
    };
  }
  return function(x) {
    x -= offset;
    return Math.sign(x) * Math.log1p(Math.abs(x / c));
  };
}

function transformSymexp(c, offset) {
  if (offset === 0) {
    return function(x) {
      return Math.sign(x) * Math.expm1(Math.abs(x)) * c;
    };
  }
  return function(x) {
    return Math.sign(x) * Math.expm1(Math.abs(x)) * c + offset;
  };
}

export function symlogish(transform) {
  var c = 1, offset = 0, scale = update();

  function update() {
    return transform(transformSymlog(c, offset), transformSymexp(c, offset));
  }

  scale.constant = function(_) {
    if (!arguments.length) return c;
    c = +_;
    return update();
  };

  scale.xOffset = function(_) {
    if (!arguments.length) return offset;
    offset = +_;
    return update();
  };

  return linearish(scale);
}

export default function symlog() {
  var scale = symlogish(transformer());

  scale.copy = function() {
    return copy(scale, symlog()).constant(scale.constant()).xOffset(scale.xOffset());
  };

  return initRange.apply(scale, arguments);
}
