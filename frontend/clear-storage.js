// Clear Local Storage Script
// Open your browser console (F12) and paste this code to clear all storage

console.log('🧹 Clearing all browser storage...');

// Clear localStorage
localStorage.clear();
console.log('✓ localStorage cleared');

// Clear sessionStorage
sessionStorage.clear();
console.log('✓ sessionStorage cleared');

// Clear cookies
document.cookie.split(";").forEach((c) => {
  document.cookie = c
    .replace(/^ +/, "")
    .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
});
console.log('✓ Cookies cleared');

// Clear IndexedDB
if (window.indexedDB) {
  indexedDB.databases().then((dbs) => {
    dbs.forEach((db) => {
      if (db.name) {
        indexedDB.deleteDatabase(db.name);
        console.log(`✓ IndexedDB ${db.name} cleared`);
      }
    });
  });
}

// Clear Service Workers
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => {
      registration.unregister();
      console.log('✓ Service worker unregistered');
    });
  });
}

// Clear Cache Storage
if ('caches' in window) {
  caches.keys().then((names) => {
    names.forEach((name) => {
      caches.delete(name);
      console.log(`✓ Cache ${name} cleared`);
    });
  });
}

console.log('✅ All storage cleared! Refresh the page (Ctrl+R or F5)');
console.log('💡 Or use: location.reload(true)');
