/* The ballpark. Pure math, using only the numbers in brad.js under "rates".
   acres: total acres to mulch or clear. land: the boxes checked.
   Price = days x hours in a day x hourly rate. The low end is a short day and the high end is a long day.
   There are no half days. A job that fills less than half a day costs one full short day: $1,200 on easy ground. */
window.estimate = function (R, acres, land) {
  var has = function (w) { return land.indexOf(w) > -1; }, rocky = has('very rocky ground');
  // thicker growth means fewer acres a day
  var pace = R.acresPerDay[(has('thick brush') ? 1 : 0) + (has('big trees') ? 1 : 0)];
  // each thing checked raises the hourly rate. Very rocky ground starts higher
  var others = land.filter(function (w) { return w !== 'very rocky ground' && !(rocky && w === 'rocks'); }).length;
  var hour = rocky ? Math.min(R.rockyHour + others * R.rockyAdd, R.rockyMost) : Math.min(R.easyHour + others * R.add, R.most);
  var days = Math.max(1, Math.ceil(acres / pace - 1 / 3 - 1e-9)), fills = acres / pace >= .5;  // whole days only. A long day fits up to a third more, so 4 easy acres is one day, the most Brad said he does
  var price = (fills ? R.hoursInDay : R.hoursInDay.slice(0, 1)).map(function (h) { return Math.round(days * h * hour / 50) * 50; });
  return { hour: hour, days: days, price: price, fills: fills };
};
