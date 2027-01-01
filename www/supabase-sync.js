(function () {
  var SUPABASE_URL = 'https://' + 'duldaintfjcwujvybdkp.supabase.co/rest/v1/portal_state';
  var SUPABASE_KEY = 'sb_publishable_5PVUPdVK4I4TGG2skreL_g_9K9enU7z';
  var STORAGE_KEY = 'ktc_portal_data_v3';
  var HEADERS = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'resolution=merge-duplicates'
  };

  var lastSyncedStr = '';
  try {
    lastSyncedStr = localStorage.getItem(STORAGE_KEY) || '';
  } catch (e) {}

  var originalSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (key, value) {
    originalSetItem(key, value);
    if (key === STORAGE_KEY && value !== lastSyncedStr) {
      lastSyncedStr = value;
      try {
        fetch(SUPABASE_URL, {
          method: 'POST',
          headers: HEADERS,
          body: JSON.stringify({
            id: 'main',
            payload: JSON.parse(value),
            updated_at: new Date().toISOString()
          })
        }).catch(function () {});
      } catch (e) {}
    }
  };

  async function cekUpdateSupabase() {
    try {
      var res = await fetch(SUPABASE_URL + '?id=eq.main&select=payload', {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY
        },
        cache: 'no-store'
      });
      if (!res.ok) return;
      var rows = await res.json();
      if (rows && rows[0] && rows[0].payload && Object.keys(rows[0].payload).length > 0) {
        var remoteStr = JSON.stringify(rows[0].payload);
        if (remoteStr !== lastSyncedStr) {
          lastSyncedStr = remoteStr;
          originalSetItem(STORAGE_KEY, remoteStr);
          window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: remoteStr }));
        }
      }
    } catch (e) {}
  }

  setTimeout(cekUpdateSupabase, 400);
  setInterval(cekUpdateSupabase, 5000);
})();