/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-bcb628bb'], (function (workbox) { 'use strict';

  workbox.setCacheNameDetails({
    prefix: "letterjam-98c87276"
  });
  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "a991bae172f627783b6a6e8f01f18879"
  }, {
    "url": "pwa-512x512.png",
    "revision": "3c7d64de597141458796093581c3708c"
  }, {
    "url": "pwa-192x192.png",
    "revision": "498844ec7f2d7188eb26a3b9a848bcb5"
  }, {
    "url": "index.html",
    "revision": "8098e40e834653de65b2a6496a427f9d"
  }, {
    "url": "icon.svg",
    "revision": "57caa287ad19b7b9014d8ced2548ba04"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "d8613edd143953328e45b47f9e3fe4a2"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/index-ssBqae8J.js",
    "revision": null
  }, {
    "url": "assets/index-CZx55urS.css",
    "revision": null
  }, {
    "url": ".nojekyll",
    "revision": "68b329da9893e34099c7d8ad5cb9c940"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "d8613edd143953328e45b47f9e3fe4a2"
  }, {
    "url": "icon.svg",
    "revision": "57caa287ad19b7b9014d8ced2548ba04"
  }, {
    "url": "pwa-192x192.png",
    "revision": "498844ec7f2d7188eb26a3b9a848bcb5"
  }, {
    "url": "pwa-512x512.png",
    "revision": "3c7d64de597141458796093581c3708c"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "a991bae172f627783b6a6e8f01f18879"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f0c3a51ad382e7283b13b389d77aa1e4"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "letterjam-98c87276-google-fonts",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "letterjam-98c87276-gstatic-fonts",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
