/* The ballpark. Pure math, using only the numbers in brad.js under "rates".
   acres: total acres to mulch or clear. land: the boxes checked.
   Price = days x hours in a day x hourly rate. The low end is a short day and the high end is a long day. */
window.estimate = function (R, acres, land) {
  var has = function (w) { return land.indexOf(w) > -1; }, rocky = has('very rocky ground');
  // thicker growth means fewer acres a day
  var pace = R.acresPerDay[(has('thick brush') ? 1 : 0) + (has('big trees') ? 1 : 0)];
  // each thing checked raises the hourly rate. Very rocky ground starts higher
  var others = land.filter(function (w) { return w !== 'very rocky ground' && !(rocky && w === 'rocks'); }).length;
  var hour = rocky ? Math.min(R.rockyHour + others * R.rockyAdd, R.rockyMost) : Math.min(R.easyHour + others * R.add, R.most);
  var days = Math.max(1, Math.ceil(acres / pace * 2 - 1e-9) / 2);  // at least one day, then half days
  var price = R.hoursInDay.map(function (h) { return Math.round(days * h * hour / 50) * 50; });
  return { hour: hour, days: days, price: price, fills: acres / pace >= .5 };
};
