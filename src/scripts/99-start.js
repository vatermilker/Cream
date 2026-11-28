/* ===== start-up: runs after every other script has set itself up ===== */
if (CLOUD) cloudInit();
else {
  if (CLOUDFAIL) { $('aNote').textContent = 'Could not load the sign-in service, so this page runs in demo mode. Your data stays in this browser. Reload to try again.'; }
  loadAcc();
  var sess = ''; try { sess = localStorage.getItem('creamer:session') || ''; } catch (e) {}
  if (sess && ACC[sess]) setTimeout(function () { loadUser(sess); }, 0); else showAuth(hadAcct() ? 'in' : 'up');
}
