(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio2) {
            var self = this || Howler3;
            if (audio2._unlocked) {
              self._html5AudioPool.push(audio2);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    initialized = false;
    init() {
      if (this.initialized) return;
      this.initialized = true;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/lab_theme.mp3"],
        loop: true,
        volume: 0.28,
        html5: false
      });
      const files = {
        correct: { path: "assets/audio/chime_correct.wav", vol: 0.55 },
        confetti: { path: "assets/audio/confetti_pop.wav", vol: 0.52 },
        wrong: { path: "assets/audio/wrong_buzz.wav", vol: 0.45 },
        click: { path: "assets/audio/ui_click.wav", vol: 0.35 },
        levelComplete: { path: "assets/audio/level_complete.wav", vol: 0.6 },
        tick: { path: "assets/audio/timer_tick.wav", vol: 0.28 },
        bossAlarm: { path: "assets/audio/boss_alarm.wav", vol: 0.42 }
      };
      Object.keys(files).forEach((key) => {
        this.sfx[key] = new import_howler.Howl({
          src: [files[key].path],
          volume: files[key].vol
        });
      });
    }
    unlockAndStartBgm() {
      this.init();
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
        if (!this.muted && this.bgm && !this.bgm.playing()) {
          this.bgm.play();
        }
      } catch {
      }
    }
    play(name) {
      this.init();
      if (this.muted) return;
      try {
        this.sfx[name]?.play();
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var audio = new SoundManager();

  // src/data.ts
  var TEAM_PRESETS = [
    { name: "Proton Pack", color: "#FF5E7E", accent: "#FFE0E7" },
    { name: "Neutron Ninjas", color: "#00B8D9", accent: "#D8F8FF" },
    { name: "Quark Squad", color: "#FFB020", accent: "#FFF3D6" },
    { name: "Atom Aces", color: "#22C55E", accent: "#DCFCE7" }
  ];
  var STATIONS = [
    {
      id: 1,
      key: "states",
      title: "State of Matter Showdown",
      shortTitle: "1. States of Matter",
      solTag: "PS.2c \xB7 Kinetic Theory",
      color: "#00B4D8",
      accent: "#CAF0F8",
      icon: "\u269B\uFE0F",
      bx: 0.18,
      by: 0.27,
      clueTitle: "Kinetic Theory & Kelvin Lock",
      clueText: "Particles in solids vibrate in place; liquids slide past each other; gases zoom freely; plasma is super-heated ionized gas. Temperature measures average kinetic energy, and Absolute Zero (0 K = -273\xB0C) is where particle motion theoretically stops.",
      description: "Drag animated particle diagrams into the right states of matter, then master Kinetic Theory and the Kelvin scale."
    },
    {
      id: 2,
      key: "phase",
      title: "Phase Change Frenzy",
      shortTitle: "2. Phase Changes",
      solTag: "PS.2c \xB7 PS.5b",
      color: "#FF6B6B",
      accent: "#FFE3E3",
      icon: "\u{1F321}\uFE0F",
      bx: 0.5,
      by: 0.19,
      clueTitle: "Heating Curve Plateau Rule",
      clueText: "During a Phase Change (melting or boiling), temperature stays FLAT on a heating curve because added Heat breaks particle attractions instead of speeding particles up. Melting, vaporization, and sublimation are Endothermic; freezing, condensation, and deposition are Exothermic.",
      description: "Analyze an interactive heating & cooling curve and identify endothermic vs. exothermic phase changes."
    },
    {
      id: 3,
      key: "tools",
      title: "Science Tool Challenge",
      shortTitle: "3. Science Tools",
      solTag: "PS.3a \xB7 PS.3d",
      color: "#8B5CF6",
      accent: "#EDE9FE",
      icon: "\u{1F9EA}",
      bx: 0.82,
      by: 0.27,
      clueTitle: "Precision & Conservation Check",
      clueText: "Read graduated cylinders at eye level from the bottom of the meniscus (mL). Convert Celsius to Kelvin using K = \xB0C + 273. By the Law of Conservation of Matter, total mass on a balance stays identical before and after a change in a closed system.",
      description: "Read interactive graduated cylinders, thermometers, and balances, and match lab equipment to its purpose."
    },
    {
      id: 4,
      key: "density",
      title: "Density Detectives",
      shortTitle: "4. Density Detectives",
      solTag: "PS.3a \xB7 PS.3b",
      color: "#F59E0B",
      accent: "#FEF3C7",
      icon: "\u2696\uFE0F",
      bx: 0.82,
      by: 0.72,
      clueTitle: "Density & Substance ID Key",
      clueText: "Density (D = m / V) is a characteristic Physical Property that identifies pure substances regardless of sample size. Objects with D < 1.0 g/cm\xB3 float in water; objects with D > 1.0 g/cm\xB3 sink.",
      description: "Calculate D = m/V, predict float or sink in water, and identify unknown pure substances using property tables."
    },
    {
      id: 5,
      key: "hazard",
      title: "Hazard Cleanup Drill",
      shortTitle: "5. Hazard Cleanup",
      solTag: "PS.3b \xB7 PS.3d",
      color: "#10B981",
      accent: "#D1FAE5",
      icon: "\u{1F9E4}",
      bx: 0.5,
      by: 0.81,
      clueTitle: "Physical vs. Chemical Evidence",
      clueText: "A Physical Change alters appearance or state without making a new substance. A Chemical Change creates a new substance\u2014look for before/after data showing gas bubbles, unexpected color change, a precipitate, or temperature shift.",
      description: "Rapidly classify physical/chemical properties and changes\u2014including before-and-after lab data\u2014before the clock runs out!"
    },
    {
      id: 6,
      key: "kinetic",
      title: "Kinetic Energy Battle",
      shortTitle: "6. Kinetic Energy",
      solTag: "PS.2c \xB7 PS.5b",
      color: "#EC4899",
      accent: "#FCE7F3",
      icon: "\u26A1",
      bx: 0.18,
      by: 0.72,
      clueTitle: "Thermal Energy Transfer Rule",
      clueText: "Heat always flows from warmer to cooler matter. Adding thermal energy (Endothermic) increases particle speed or triggers melting/vaporization; removing thermal energy (Exothermic) slows particles or triggers condensation/freezing.",
      description: "Connect particle speed, temperature, and heat transfer to decide when energy is added or removed."
    }
  ];
  var VOCABULARY_TERMS = [
    {
      term: "Property",
      tag: "PS.3a",
      definition: "A characteristic used to describe or identify matter. Physical properties (density, color, melting point) can be observed without changing identity; chemical properties (flammability, reactivity) describe how matter forms new substances.",
      example: "Copper has a density of 8.96 g/cm\xB3 and conducts electricity well."
    },
    {
      term: "Physical Change",
      tag: "PS.3b",
      definition: "A change in size, shape, or state of matter that does NOT produce a new chemical substance.",
      example: "Melting ice, dissolving sugar in water, or cutting aluminum foil."
    },
    {
      term: "Chemical Change",
      tag: "PS.3b",
      definition: "A change in which one or more substances react to form brand-new substances with different properties.",
      example: "Iron rusting, vinegar + baking soda bubbling CO\u2082 gas, or burning wood."
    },
    {
      term: "Phase Change",
      tag: "PS.2c",
      definition: "A reversible physical change from one state of matter to another when thermal energy is added or removed.",
      example: "Melting, freezing, vaporization, condensation, sublimation, and deposition."
    },
    {
      term: "(Kinetic) Theory",
      tag: "PS.2c",
      definition: "The scientific theory stating that all matter is made of tiny particles in constant motion; higher energy means faster motion and greater spacing.",
      example: "Gas particles move much faster and farther apart than solid particles."
    },
    {
      term: "Temperature",
      tag: "PS.2c",
      definition: "A measure of the average kinetic energy of the particles in a substance (measured in \xB0C or Kelvin).",
      example: "Water freezes at 0\xB0C (273 K) and boils at 100\xB0C (373 K). Absolute zero is 0 K (-273\xB0C)."
    },
    {
      term: "Heat",
      tag: "PS.5b",
      definition: "The transfer of thermal energy from a warmer object or substance to a cooler one.",
      example: "Heat flows from warm hands into an ice cube, causing it to melt."
    },
    {
      term: "Endothermic",
      tag: "PS.5b",
      definition: "A process or phase change that ABSORBS thermal energy (heat) from its surroundings, often making the surroundings feel colder.",
      example: "Melting ice, boiling water, sublimation of dry ice, and instant cold packs."
    },
    {
      term: "Exothermic",
      tag: "PS.5b",
      definition: "A process or phase change that RELEASES thermal energy (heat) to its surroundings, making the surroundings feel warmer.",
      example: "Freezing water, condensation on a cold glass, hand warmers, and combustion."
    },
    {
      term: "Law of Conservation of Matter",
      tag: "PS.3d",
      definition: "Matter cannot be created or destroyed in a physical or chemical change\u2014the total mass of a closed system stays exactly the same.",
      example: "Mixing 50 g of vinegar and 10 g of baking soda inside a sealed bag still weighs 60 g after fizzing."
    }
  ];
  var SUBSTANCE_TABLE = [
    {
      name: "Oak Wood",
      density: 0.75,
      color: "Tan / Brown",
      meltingPointC: 300,
      boilingPointC: 500,
      propertyUse: "Low density (floats in water); strong structural timber"
    },
    {
      name: "Ice (Solid Water)",
      density: 0.92,
      color: "Clear / White",
      meltingPointC: 0,
      boilingPointC: 100,
      propertyUse: "Less dense than liquid water, so it floats and insulates lakes"
    },
    {
      name: "Liquid Water",
      density: 1,
      color: "Colorless",
      meltingPointC: 0,
      boilingPointC: 100,
      propertyUse: "Reference standard (1.0 g/cm\xB3); universal lab solvent"
    },
    {
      name: "Aluminum",
      density: 2.7,
      color: "Silvery-gray",
      meltingPointC: 660,
      boilingPointC: 2470,
      propertyUse: "Low-density metal, malleable & lightweight for aircraft"
    },
    {
      name: "Quartz",
      density: 2.65,
      color: "Clear / Milky",
      meltingPointC: 1650,
      boilingPointC: 2230,
      propertyUse: "Hard crystalline mineral used in watches & lab glassware"
    },
    {
      name: "Iron",
      density: 7.87,
      color: "Dark gray",
      meltingPointC: 1538,
      boilingPointC: 2862,
      propertyUse: "Magnetic & strong metal; rusts when exposed to oxygen & water"
    },
    {
      name: "Copper",
      density: 8.96,
      color: "Reddish-orange",
      meltingPointC: 1085,
      boilingPointC: 2562,
      propertyUse: "Excellent electrical & thermal conductor for lab wiring"
    },
    {
      name: "Gold",
      density: 19.3,
      color: "Bright yellow",
      meltingPointC: 1064,
      boilingPointC: 2970,
      propertyUse: "Very high density, non-reactive & ductile for precision contacts"
    }
  ];
  var FORMULAS = [
    { name: "Density", expr: "D = m / V", note: "Units: g/cm\xB3 or g/mL" },
    { name: "Mass from Density", expr: "m = D \xD7 V", note: "Multiply density by volume" },
    { name: "Volume from Density", expr: "V = m / D", note: "Divide mass by density" },
    { name: "Celsius to Kelvin", expr: "K = \xB0C + 273", note: "Absolute Zero = 0 K (-273\xB0C)" },
    { name: "Float / Sink in Water", expr: "D < 1.0 \u2192 Float", note: "D > 1.0 g/cm\xB3 \u2192 Sink" },
    { name: "Conservation of Matter", expr: "Mass_before = Mass_after", note: "Always equal in a closed system" }
  ];

  // src/board.ts
  var LabBoardRenderer = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    elapsed = 0;
    bgImg;
    reactorImg;
    bgReady = false;
    reactorReady = false;
    hoveredTarget = null;
    boardRect = { x: 0, y: 0, w: 1280, h: 720 };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for lab board");
      this.ctx = ctx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgReady = true;
      };
      this.bgImg.src = "assets/backgrounds/lab_board.png";
      this.reactorImg = new Image();
      this.reactorImg.onload = () => {
        this.reactorReady = true;
      };
      this.reactorImg.src = "assets/sprites/reactor_core.png";
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const topSafe = this.width < 700 ? 104 : 84;
      const bottomSafe = 54;
      const sideSafe = this.width < 700 ? 14 : 28;
      this.boardRect = {
        x: sideSafe,
        y: topSafe,
        w: Math.max(280, this.width - sideSafe * 2),
        h: Math.max(240, this.height - topSafe - bottomSafe)
      };
    }
    getStationCoords(bx, by) {
      return {
        x: this.boardRect.x + bx * this.boardRect.w,
        y: this.boardRect.y + by * this.boardRect.h
      };
    }
    getReactorCoords() {
      return {
        x: this.boardRect.x + 0.5 * this.boardRect.w,
        y: this.boardRect.y + 0.5 * this.boardRect.h
      };
    }
    getNodeRadius() {
      return Math.max(30, Math.min(48, Math.min(this.boardRect.w, this.boardRect.h) * 0.088));
    }
    hitTest(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const r = this.getNodeRadius() * 1.18;
      for (const s of STATIONS) {
        const pos = this.getStationCoords(s.bx, s.by);
        const dist = Math.hypot(x - pos.x, y - pos.y);
        if (dist <= r) {
          return { type: "station", stationId: s.id };
        }
      }
      const core = this.getReactorCoords();
      const coreR = this.getNodeRadius() * 1.42;
      if (Math.hypot(x - core.x, y - core.y) <= coreR) {
        return { type: "boss" };
      }
      return null;
    }
    setHover(target) {
      this.hoveredTarget = target;
    }
    update(dt) {
      this.elapsed += dt;
    }
    render(state) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (this.bgReady) {
        const imgAspect = this.bgImg.naturalWidth / Math.max(1, this.bgImg.naturalHeight);
        const viewAspect = this.width / Math.max(1, this.height);
        let dw = this.width;
        let dh = this.height;
        let dx = 0;
        let dy = 0;
        if (viewAspect > imgAspect) {
          dw = this.width;
          dh = this.width / imgAspect;
          dy = (this.height - dh) * 0.5;
        } else {
          dh = this.height;
          dw = this.height * imgAspect;
          dx = (this.width - dw) * 0.5;
        }
        ctx.drawImage(this.bgImg, dx, dy, dw, dh);
        ctx.fillStyle = "rgba(244, 253, 250, 0.24)";
        ctx.fillRect(0, 0, this.width, this.height);
      } else {
        ctx.fillStyle = "#E6FAF4";
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const isBoard = state.screen === "board";
      const isTitle = state.screen === "title";
      if (isBoard || isTitle) {
        this.drawConduits(state);
        this.drawReactorCore(state);
        this.drawStations(state);
      }
    }
    drawConduits(state) {
      const ctx = this.ctx;
      const core = this.getReactorCoords();
      const pts = STATIONS.map((s) => this.getStationCoords(s.bx, s.by));
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const completed = state.completedStations.includes(STATIONS[i].id);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = completed ? "#22C55E" : "#94E2D5";
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.setLineDash([12, 18]);
        ctx.lineDashOffset = -this.elapsed * (completed ? 55 : 22);
        ctx.strokeStyle = completed ? "#DCFCE7" : "#FFFFFF";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const completed = state.completedStations.includes(STATIONS[i].id);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(core.x, core.y);
        ctx.strokeStyle = completed ? "rgba(34, 197, 94, 0.72)" : "rgba(27, 37, 75, 0.22)";
        ctx.lineWidth = completed ? 6 : 4;
        ctx.setLineDash(completed ? [] : [8, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (completed) {
          const t = (this.elapsed * 0.65 + i * 0.16) % 1;
          const ox = p.x + (core.x - p.x) * t;
          const oy = p.y + (core.y - p.y) * t;
          ctx.beginPath();
          ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "#FACC15";
          ctx.fill();
          ctx.strokeStyle = "#1B254B";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawReactorCore(state) {
      const ctx = this.ctx;
      const core = this.getReactorCoords();
      const allDone = state.completedStations.length >= STATIONS.length;
      const isHovered = this.hoveredTarget?.type === "boss";
      const baseR = this.getNodeRadius() * 1.38;
      const pulse = 1 + Math.sin(this.elapsed * (allDone ? 4.5 : 2.2)) * (allDone ? 0.06 : 0.025);
      const r = baseR * (isHovered ? 1.07 : 1) * pulse;
      ctx.save();
      ctx.beginPath();
      ctx.arc(core.x, core.y, r * 1.18, 0, Math.PI * 2);
      ctx.fillStyle = state.bossCompleted ? "rgba(34, 197, 94, 0.28)" : allDone ? "rgba(255, 94, 126, 0.28)" : "rgba(27, 37, 75, 0.16)";
      ctx.fill();
      if (this.reactorReady) {
        ctx.save();
        ctx.translate(core.x, core.y);
        ctx.rotate(this.elapsed * (allDone ? 0.55 : 0.15));
        const drawSize = r * 2.5;
        ctx.drawImage(this.reactorImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(core.x, core.y, r, 0, Math.PI * 2);
        ctx.fillStyle = allDone ? "#FF5E7E" : "#64748B";
        ctx.fill();
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      const label = state.bossCompleted ? "CORE STABILIZED \u2713" : allDone ? "FINAL BOSS: OVERRIDE!" : `CORE LOCKED (${state.completedStations.length}/6)`;
      this.drawPillLabel(
        core.x,
        core.y + baseR * 1.18,
        label,
        state.bossCompleted ? "#16A34A" : allDone ? "#E11D48" : "#1B254B",
        "#FFFFFF"
      );
      ctx.restore();
    }
    drawStations(state) {
      const ctx = this.ctx;
      const r = this.getNodeRadius();
      for (const s of STATIONS) {
        const pos = this.getStationCoords(s.bx, s.by);
        const completed = state.completedStations.includes(s.id);
        const hovered = this.hoveredTarget?.type === "station" && this.hoveredTarget.stationId === s.id;
        const bob = Math.sin(this.elapsed * 2.4 + s.id * 1.1) * 3;
        const scale = hovered ? 1.09 : 1;
        ctx.save();
        ctx.translate(pos.x, pos.y + bob);
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.arc(0, 6, r * 1.03, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(27, 37, 75, 0.22)";
        ctx.fill();
        if (!completed) {
          const ringPulse = r * (1.08 + Math.sin(this.elapsed * 3.2 + s.id) * 0.08);
          ctx.beginPath();
          ctx.arc(0, 0, ringPulse, 0, Math.PI * 2);
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.55;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = completed ? "#DCFCE7" : s.accent;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#1B254B";
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        ctx.fillStyle = completed ? "#22C55E" : s.color;
        ctx.fill();
        ctx.font = `${Math.round(r * 0.82)}px "Varela Round", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(s.icon, 0, 2);
        const badgeR = Math.max(13, r * 0.34);
        ctx.beginPath();
        ctx.arc(-r * 0.72, -r * 0.72, badgeR, 0, Math.PI * 2);
        ctx.fillStyle = completed ? "#16A34A" : "#1B254B";
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#FFFFFF";
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${Math.round(badgeR * 1.15)}px "Space Mono", monospace`;
        ctx.fillText(completed ? "\u2713" : String(s.id), -r * 0.72, -r * 0.72 + 1);
        ctx.restore();
        this.drawPillLabel(
          pos.x,
          pos.y + r + 18,
          s.shortTitle,
          completed ? "#15803D" : "#1B254B",
          "#FFFFFF"
        );
      }
      const nextStation = STATIONS.find((s) => !state.completedStations.includes(s.id));
      const anchor = nextStation ? this.getStationCoords(nextStation.bx, nextStation.by) : this.getReactorCoords();
      const orbitR = r * 1.32;
      state.teams.forEach((team, idx) => {
        const angle = this.elapsed * 0.9 + idx * Math.PI * 2 / Math.max(1, state.teams.length) - Math.PI / 2;
        const px = anchor.x + Math.cos(angle) * orbitR;
        const py = anchor.y + Math.sin(angle) * orbitR * 0.68;
        const isActive = idx === state.activeTeamIndex;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, isActive ? 11 : 8, 0, Math.PI * 2);
        ctx.fillStyle = team.color;
        ctx.fill();
        ctx.lineWidth = isActive ? 3.5 : 2.5;
        ctx.strokeStyle = isActive ? "#FACC15" : "#1B254B";
        ctx.stroke();
        ctx.restore();
      });
    }
    drawPillLabel(cx, cy, text, bg, fg) {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = '700 13px "Varela Round", sans-serif';
      const metrics = ctx.measureText(text);
      const padX = 11;
      const w = metrics.width + padX * 2;
      const h = 24;
      const x = cx - w * 0.5;
      const y = cy - h * 0.5;
      const rad = 12;
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
      ctx.fillStyle = fg;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, cy + 0.5);
      ctx.restore();
    }
  };

  // src/confetti.ts
  var COLORS = [
    "#FF5E7E",
    "#00B8D9",
    "#FFB020",
    "#22C55E",
    "#8B5CF6",
    "#EC4899",
    "#FACC15"
  ];
  var ConfettiSystem = class {
    canvas;
    ctx;
    pieces = [];
    width = 1280;
    height = 720;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for confetti");
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    burst(x, y, count = 48) {
      const cx = x ?? this.width * 0.5;
      const cy = y ?? this.height * 0.42;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 180 + Math.random() * 380;
        const shapes = ["rect", "circle", "star"];
        this.pieces.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 160,
          size: 6 + Math.random() * 7,
          color: COLORS[i % COLORS.length],
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 11,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.9,
          shape: shapes[i % shapes.length]
        });
      }
    }
    celebrationShower() {
      this.burst(this.width * 0.25, this.height * 0.35, 36);
      this.burst(this.width * 0.5, this.height * 0.28, 48);
      this.burst(this.width * 0.75, this.height * 0.35, 36);
    }
    update(dt) {
      if (this.pieces.length === 0) return;
      const gravity = 760;
      for (let i = this.pieces.length - 1; i >= 0; i--) {
        const p = this.pieces[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.pieces.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(0.96, dt * 60);
        p.vy += gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      }
    }
    render() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      if (this.pieces.length === 0) return;
      for (const p of this.pieces) {
        const alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 2));
        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rot);
        this.ctx.fillStyle = p.color;
        this.ctx.strokeStyle = "#1B254B";
        this.ctx.lineWidth = 1.5;
        if (p.shape === "rect") {
          this.ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
          this.ctx.strokeRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else if (p.shape === "circle") {
          this.ctx.beginPath();
          this.ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.stroke();
        } else {
          this.ctx.beginPath();
          for (let s = 0; s < 5; s++) {
            const a1 = s * 2 * Math.PI / 5 - Math.PI / 2;
            const a2 = a1 + Math.PI / 5;
            const r1 = p.size * 0.65;
            const r2 = p.size * 0.3;
            if (s === 0) this.ctx.moveTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
            else this.ctx.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
            this.ctx.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2);
          }
          this.ctx.closePath();
          this.ctx.fill();
          this.ctx.stroke();
        }
        this.ctx.restore();
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  async function loadStorage(key) {
    try {
      const pf = window.pillowfort?.storage;
      if (pf?.getItem) {
        const result = await Promise.race([
          Promise.resolve(pf.getItem(key)),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
        if (typeof result === "string") return result;
      }
    } catch {
    }
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  async function saveStorage(key, value) {
    memoryStore.set(key, value);
    try {
      const pf = window.pillowfort?.storage;
      if (pf?.setItem) {
        await Promise.race([
          Promise.resolve(pf.setItem(key, value)),
          new Promise((resolve) => setTimeout(resolve, 500))
        ]);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }

  // src/stations/boss_reactor.ts
  var BOSS_STEPS = [
    {
      title: "Stage 1: Coolant Core Density Lock",
      badge: "DENSITY + SUBSTANCE ID",
      dataStrip: "Core Block: m = 270 g \xB7 V = 100 cm\xB3 \xB7 Silvery-gray \xB7 Melting Point = 660\xB0C",
      prompt: "Calculate the coolant block\u2019s density (D = m / V), identify the pure substance, and confirm whether it sinks into the water coolant tank (1.0 g/cm\xB3)!",
      choices: [
        "D = 2.7 g/cm\xB3 \xB7 Aluminum \xB7 Sinks in water",
        "D = 0.37 g/cm\xB3 \xB7 Oak Wood \xB7 Floats in water",
        "D = 8.96 g/cm\xB3 \xB7 Copper \xB7 Sinks in water",
        "D = 2.7 g/cm\xB3 \xB7 Aluminum \xB7 Floats in water"
      ],
      correct: 0,
      explanation: "LOCK 1 ENGAGED! 270 g \xF7 100 cm\xB3 = 2.7 g/cm\xB3 (Aluminum), which is denser than 1.0 g/cm\xB3 so it sinks cleanly into the coolant bay!"
    },
    {
      title: "Stage 2: Phase Change & Kelvin Override",
      badge: "PHASE CHANGE + KELVIN",
      dataStrip: "Reactor Steam: 100\xB0C (373 K) \u2192 Must condense back into Liquid Water",
      prompt: "To condense reactor steam (Gas \u2192 Liquid) on the cooling curve plateau, what thermal action is required\u2014and what is 100\xB0C in Kelvin?",
      choices: [
        "Add Heat (Endothermic) \xB7 173 K",
        "Remove Heat (Exothermic) \xB7 373 K",
        "Add Heat (Exothermic) \xB7 273 K",
        "Remove Heat (Endothermic) \xB7 0 K"
      ],
      correct: 1,
      explanation: "LOCK 2 ENGAGED! Condensation is Exothermic (Heat removed), and 100\xB0C + 273 = 373 K!"
    },
    {
      title: "Stage 3: Sealed Chamber Conservation Audit",
      badge: "CONSERVATION OF MATTER",
      dataStrip: "Before: 120 g Liquid A + 30 g Powder B (Sealed Chamber) \u2192 After: Glowing Precipitate + Gas",
      prompt: "A Chemical Change just occurred inside the sealed containment chamber. By the Law of Conservation of Matter, what MUST the final total mass be?",
      choices: [
        "120 g (the powder disappeared)",
        "135 g (gas has negative mass)",
        "150 g (total mass stays exactly conserved in a closed system)",
        "180 g (chemical changes create new atoms)"
      ],
      correct: 2,
      explanation: "LOCK 3 ENGAGED! 120 g + 30 g = 150 g! Matter is never created or destroyed in a closed system."
    },
    {
      title: "Stage 4: Final Kinetic Damper Calibration",
      badge: "KINETIC THEORY + ABSOLUTE ZERO",
      dataStrip: "Target: Lower particle speed without reaching Absolute Zero (0 K)",
      prompt: "Why must the safety damper stay ABOVE 0 K (-273\xB0C) according to Kinetic Theory?",
      choices: [
        "At 0 K (Absolute Zero), molecular movement theoretically stops completely.",
        "At 0 K, water immediately boils into plasma.",
        "At 0 K, density drops to zero and mass vanishes.",
        "0 K is the exact same temperature as 0\xB0C."
      ],
      correct: 0,
      explanation: "CORE STABILIZED 100%! You mastered Density, Phase Changes, Conservation of Matter, and Kinetic Theory to save the lab!"
    }
  ];
  function mountBossRound(container, cb, onVictory) {
    let stepIdx = 0;
    let destroyed = false;
    audio.play("bossAlarm");
    function render() {
      if (destroyed) return;
      const step = BOSS_STEPS[stepIdx];
      const pct = Math.round(stepIdx / BOSS_STEPS.length * 100);
      container.innerHTML = `
      <div class="mm-station-body boss-body">
        <div class="boss-header-strip">
          <img src="assets/sprites/reactor_core.png" alt="Reactor Core" class="boss-core-thumb" />
          <div class="boss-header-info">
            <div class="boss-kicker">\u{1F6A8} FINAL BOSS ROUND \xB7 CORE CONTAINMENT OVERRIDE</div>
            <div class="boss-title">${step.title}</div>
            <div class="boss-progress-track">
              <div class="boss-progress-fill" style="width:${pct}%"></div>
              <span class="boss-progress-text">Reactor Stability: ${pct}%</span>
            </div>
          </div>
        </div>

        <div class="boss-data-bar">
          <span class="mm-pill mm-pill-coral">${step.badge}</span>
          <span class="boss-data-mono">${step.dataStrip}</span>
        </div>

        <div class="mm-question-card">
          <div class="mm-question-text">${step.prompt}</div>
          <div class="mm-choices">
            ${step.choices.map(
        (ch, i) => `
              <button type="button" class="mm-choice-btn" data-idx="${i}">
                <span class="mm-choice-letter">${String.fromCharCode(65 + i)}</span>
                <span>${ch}</span>
              </button>
            `
      ).join("")}
          </div>
          <div class="mm-feedback" id="boss-feedback">Work together! Open your Digital Reference Tablet anytime to double-check formulas.</div>
        </div>
      </div>
    `;
      let locked = false;
      container.querySelectorAll(".mm-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const pick = Number(btn.dataset.idx);
          const rect = btn.getBoundingClientRect();
          const fb = container.querySelector("#boss-feedback");
          if (pick === step.correct) {
            locked = true;
            btn.classList.add("is-correct");
            fb.textContent = step.explanation;
            fb.className = "mm-feedback is-success";
            cb.awardPoints(250, step.explanation, rect.left + rect.width / 2, rect.top);
            setTimeout(() => {
              if (destroyed) return;
              stepIdx++;
              if (stepIdx >= BOSS_STEPS.length) {
                onVictory();
              } else {
                cb.nextTurn();
                render();
              }
            }, 1050);
          } else {
            btn.classList.add("is-wrong");
            fb.textContent = "Containment warning! Check D = m/V, K = \xB0C + 273, or the Law of Conservation of Matter and try again!";
            fb.className = "mm-feedback is-error";
            cb.recordMiss("Override code rejected\u2014try again!");
          }
        });
      });
    }
    render();
    return () => {
      destroyed = true;
    };
  }

  // src/stations/station1_states.ts
  var QUIZ_QUESTIONS = [
    {
      prompt: "According to Kinetic Theory, what happens to particle motion and Temperature when thermal energy is added to a liquid?",
      choices: [
        "Particles move faster and average kinetic energy (Temperature) increases.",
        "Particles lock into a rigid grid and Temperature drops.",
        "Particles stop moving completely because energy is absorbed.",
        "Particle mass increases while speed stays identical."
      ],
      correct: 0,
      explanation: "Correct! Kinetic Theory states that Temperature measures the average kinetic energy of particles\u2014adding energy makes them move faster."
    },
    {
      prompt: "On the Kelvin scale, what happens to molecular movement at Absolute Zero (0 K, or -273\xB0C)?",
      choices: [
        "Molecules move at maximum speed and turn into plasma.",
        "Molecular movement theoretically stops because kinetic energy reaches zero.",
        "Water boils rapidly into steam.",
        "Particles expand to fill the entire container."
      ],
      correct: 1,
      explanation: "Spot on! Absolute Zero (0 K = -273\xB0C) is the lowest possible temperature, where molecular kinetic energy and motion theoretically stop."
    },
    {
      prompt: "A lab chamber is cooled to 27\xB0C. What is that same temperature on the Kelvin scale? (Use K = \xB0C + 273)",
      choices: ["246 K", "273 K", "300 K", "373 K"],
      correct: 2,
      explanation: "Nailed it! K = 27\xB0C + 273 = 300 K. Notice both scales use the same degree size, just shifted by 273."
    }
  ];
  function mountStation1(container, cb) {
    let phase = "drag";
    let quizIdx = 0;
    let selectedCard = null;
    let draggingId = null;
    let dragTimer = 45 + cb.getGogglesBonusSec();
    let timerInterval = null;
    let rafId = 0;
    let destroyed = false;
    const cards = [
      { id: "gas", label: "Sample A", hint: "Fast, far apart, fills container", placed: false },
      { id: "solid", label: "Sample B", hint: "Tightly packed, vibrates in place", placed: false },
      { id: "plasma", label: "Sample C", hint: "Super-heated charged ions & electrons", placed: false },
      { id: "liquid", label: "Sample D", hint: "Close together, slides past freely", placed: false }
    ];
    const dropTargets = [
      { id: "solid", title: "SOLID", color: "#3B82F6" },
      { id: "liquid", title: "LIQUID", color: "#06B6D4" },
      { id: "gas", title: "GAS", color: "#F59E0B" },
      { id: "plasma", title: "PLASMA", color: "#EC4899" }
    ];
    const particleMap = /* @__PURE__ */ new Map();
    function initParticles(state) {
      const list = [];
      if (state === "solid") {
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const bx = 26 + c * 20;
            const by = 22 + r * 18;
            list.push({ x: bx, y: by, vx: 0, vy: 0, bx, by });
          }
        }
      } else if (state === "liquid") {
        for (let i = 0; i < 14; i++) {
          const x = 16 + i % 5 * 18 + Math.random() * 6;
          const y = 44 + Math.floor(i / 5) * 16 + Math.random() * 5;
          list.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 18,
            bx: x,
            by: y
          });
        }
      } else if (state === "gas") {
        for (let i = 0; i < 9; i++) {
          list.push({
            x: 16 + Math.random() * 88,
            y: 16 + Math.random() * 68,
            vx: (Math.random() - 0.5) * 130,
            vy: (Math.random() - 0.5) * 130,
            bx: 0,
            by: 0
          });
        }
      } else {
        for (let i = 0; i < 11; i++) {
          list.push({
            x: 16 + Math.random() * 88,
            y: 16 + Math.random() * 68,
            vx: (Math.random() - 0.5) * 165,
            vy: (Math.random() - 0.5) * 165,
            bx: 0,
            by: 0,
            charge: i % 2 === 0
          });
        }
      }
      return list;
    }
    ["solid", "liquid", "gas", "plasma"].forEach(
      (s) => particleMap.set(s, initParticles(s))
    );
    function render() {
      if (destroyed) return;
      if (phase === "drag") {
        renderDragPhase();
      } else {
        renderQuizPhase();
      }
    }
    function renderDragPhase() {
      const bonusTag = cb.getGogglesBonusSec() > 0 ? `<span class="mm-pill mm-pill-teal">\u{1F97D} Goggles +${cb.getGogglesBonusSec()}s</span>` : "";
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-blue">Part 1 of 2: Particle Diagram Lab</span>
          <span class="mm-pill mm-pill-warn" id="s1-timer">\u23F1 ${dragTimer}s</span>
          ${bonusTag}
        </div>
        <p class="mm-instruction">
          <strong>Drag & drop</strong> (or tap a sample, then tap a pod) to match each animated particle diagram to its <strong>State of Matter</strong>!
        </p>
        <div class="s1-grid">
          <div class="s1-col">
            <div class="mm-subhead">Animated Particle Samples</div>
            <div class="s1-cards" id="s1-cards">
              ${cards.map(
        (c) => `
                <div class="s1-card ${c.placed ? "is-placed" : ""} ${selectedCard === c.id ? "is-selected" : ""}"
                     draggable="${!c.placed}"
                     data-card="${c.id}">
                  <canvas class="s1-mini-canvas" width="120" height="96" data-state="${c.id}"></canvas>
                  <div class="s1-card-meta">
                    <div class="s1-card-title">${c.label}</div>
                    <div class="s1-card-hint">${c.placed ? "Matched \u2713" : "Observe motion"}</div>
                  </div>
                </div>
              `
      ).join("")}
            </div>
          </div>
          <div class="s1-col">
            <div class="mm-subhead">Containment Pods</div>
            <div class="s1-pods" id="s1-pods">
              ${dropTargets.map((t) => {
        const matched = cards.find((c) => c.id === t.id && c.placed);
        return `
                  <button type="button" class="s1-pod ${matched ? "is-matched" : ""}" data-pod="${t.id}" style="--pod-color:${t.color}">
                    <div class="s1-pod-title">${t.title}</div>
                    <div class="s1-pod-status">${matched ? `\u2713 ${matched.label} Locked!` : "Drop or Tap Here"}</div>
                  </button>
                `;
      }).join("")}
            </div>
          </div>
        </div>
        <div class="mm-feedback" id="s1-feedback">Tip: Watch how tightly packed and fast the particles move!</div>
      </div>
    `;
      container.querySelectorAll(".s1-card:not(.is-placed)").forEach((el) => {
        const id = el.dataset.card;
        el.addEventListener("click", () => {
          audio.play("click");
          selectedCard = selectedCard === id ? null : id;
          renderDragPhase();
        });
        el.addEventListener("dragstart", (e) => {
          draggingId = id;
          selectedCard = id;
          e.dataTransfer?.setData("text/plain", id);
        });
      });
      container.querySelectorAll(".s1-pod:not(.is-matched)").forEach((pod) => {
        const targetId = pod.dataset.pod;
        pod.addEventListener("dragover", (e) => {
          e.preventDefault();
          pod.classList.add("is-over");
        });
        pod.addEventListener("dragleave", () => pod.classList.remove("is-over"));
        pod.addEventListener("drop", (e) => {
          e.preventDefault();
          pod.classList.remove("is-over");
          const dropped = e.dataTransfer?.getData("text/plain") || draggingId;
          if (dropped) attemptMatch(dropped, targetId, pod);
        });
        pod.addEventListener("click", () => {
          if (selectedCard) {
            attemptMatch(selectedCard, targetId, pod);
          }
        });
      });
    }
    function attemptMatch(sampleId, podId, podEl) {
      const rect = podEl.getBoundingClientRect();
      if (sampleId === podId) {
        const card = cards.find((c) => c.id === sampleId);
        if (card) card.placed = true;
        selectedCard = null;
        draggingId = null;
        cb.awardPoints(
          100,
          `Awesome! ${podId.toUpperCase()} particle motion matched!`,
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        );
        if (cards.every((c) => c.placed)) {
          if (timerInterval) clearInterval(timerInterval);
          setTimeout(() => {
            if (destroyed) return;
            phase = "quiz";
            cb.nextTurn();
            render();
          }, 650);
        } else {
          renderDragPhase();
        }
      } else {
        cb.recordMiss(
          `Not quite! Look closely at particle spacing and speed for ${podId.toUpperCase()}.`
        );
        const fb = container.querySelector("#s1-feedback");
        if (fb) {
          fb.textContent = `Try again! Solids vibrate in place, liquids slide, gases zoom freely, and plasma glows with charged ions.`;
          fb.classList.add("is-error");
        }
      }
    }
    function renderQuizPhase() {
      const q = QUIZ_QUESTIONS[quizIdx];
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-blue">Part 2 of 2: Kinetic Theory & Kelvin (${quizIdx + 1}/${QUIZ_QUESTIONS.length})</span>
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>
        <div class="mm-question-card">
          <div class="mm-question-text">${q.prompt}</div>
          <div class="mm-choices" id="s1-choices">
            ${q.choices.map(
        (ch, i) => `
              <button type="button" class="mm-choice-btn" data-idx="${i}">
                <span class="mm-choice-letter">${String.fromCharCode(65 + i)}</span>
                <span>${ch}</span>
              </button>
            `
      ).join("")}
          </div>
          <div class="mm-feedback" id="s1-q-feedback">Select the best scientific explanation.</div>
        </div>
      </div>
    `;
      let locked = false;
      container.querySelectorAll(".mm-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const idx = Number(btn.dataset.idx);
          const rect = btn.getBoundingClientRect();
          const fb = container.querySelector("#s1-q-feedback");
          if (idx === q.correct) {
            locked = true;
            btn.classList.add("is-correct");
            fb.textContent = q.explanation;
            fb.className = "mm-feedback is-success";
            cb.awardPoints(120, q.explanation, rect.left + rect.width / 2, rect.top);
            setTimeout(() => {
              if (destroyed) return;
              quizIdx++;
              if (quizIdx >= QUIZ_QUESTIONS.length) {
                cb.onComplete(1);
              } else {
                cb.nextTurn();
                renderQuizPhase();
              }
            }, 950);
          } else {
            btn.classList.add("is-wrong");
            fb.textContent = "Not quite! Check your Digital Reference Tablet for Kinetic Theory & Kelvin tips.";
            fb.className = "mm-feedback is-error";
            cb.recordMiss("Incorrect choice\u2014try again!");
          }
        });
      });
    }
    let lastT = performance.now();
    function animateParticles(now) {
      if (destroyed) return;
      const dt = Math.min(0.05, (now - lastT) / 1e3);
      lastT = now;
      if (phase === "drag") {
        const canvases = container.querySelectorAll(".s1-mini-canvas");
        canvases.forEach((canvas) => {
          const state = canvas.dataset.state;
          const ctx = canvas.getContext("2d");
          const list = particleMap.get(state);
          if (!ctx || !list) return;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = state === "plasma" ? "#1E1B4B" : "#F8FAFC";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.strokeStyle = "#1B254B";
          ctx.lineWidth = 3;
          ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
          const time = now * 1e-3;
          for (const p of list) {
            if (state === "solid") {
              p.x = p.bx + Math.sin(time * 18 + p.by) * 1.4;
              p.y = p.by + Math.cos(time * 16 + p.bx) * 1.4;
            } else if (state === "liquid") {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              if (p.x < 12 || p.x > 108) p.vx *= -1;
              if (p.y < 38 || p.y > 86) p.vy *= -1;
              p.x = Math.max(12, Math.min(108, p.x));
              p.y = Math.max(38, Math.min(86, p.y));
            } else {
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              if (p.x < 10 || p.x > 110) p.vx *= -1;
              if (p.y < 10 || p.y > 86) p.vy *= -1;
              p.x = Math.max(10, Math.min(110, p.x));
              p.y = Math.max(10, Math.min(86, p.y));
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, state === "solid" ? 6.5 : 5.5, 0, Math.PI * 2);
            if (state === "solid") ctx.fillStyle = "#3B82F6";
            else if (state === "liquid") ctx.fillStyle = "#06B6D4";
            else if (state === "gas") ctx.fillStyle = "#F59E0B";
            else ctx.fillStyle = p.charge ? "#F472B6" : "#38BDF8";
            ctx.fill();
            ctx.strokeStyle = state === "plasma" ? "#FFFFFF" : "#1B254B";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            if (state === "plasma") {
              ctx.fillStyle = "#1B254B";
              ctx.font = "bold 8px sans-serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(p.charge ? "+" : "\u2212", p.x, p.y + 0.5);
            }
          }
        });
      }
      rafId = requestAnimationFrame(animateParticles);
    }
    timerInterval = window.setInterval(() => {
      if (phase !== "drag" || destroyed) return;
      if (dragTimer > 0) {
        dragTimer--;
        const el = container.querySelector("#s1-timer");
        if (el) el.textContent = `\u23F1 ${dragTimer}s`;
      }
    }, 1e3);
    render();
    rafId = requestAnimationFrame(animateParticles);
    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      if (timerInterval) clearInterval(timerInterval);
    };
  }

  // src/stations/station2_phase.ts
  var CURVE_TASKS = [
    {
      prompt: "Click the segment on the heating curve where the substance is MELTING (a Phase Change from solid to liquid where Temperature stays flat at 0\xB0C).",
      targetSegment: "B",
      explanation: "Exact! Segment B is the melting plateau (0\xB0C). Added Heat breaks particle attractions instead of raising Temperature!"
    },
    {
      prompt: "Click the segment where the substance is a LIQUID warming up from 0\xB0C to 100\xB0C as particles gain kinetic energy.",
      targetSegment: "C",
      explanation: "Correct! Along Segment C, liquid water absorbs Heat and its Temperature climbs steadily."
    },
    {
      prompt: "Click the VAPORIZATION (boiling) plateau where liquid turns into gas at 100\xB0C (an Endothermic Phase Change).",
      targetSegment: "D",
      explanation: "Spot on! Segment D is the 100\xB0C boiling plateau\u2014an Endothermic Physical Change!"
    }
  ];
  var PHASE_QUESTIONS = [
    {
      prompt: "Dry ice (solid CO\u2082) turns directly into gas without becoming a liquid first. What Phase Change is this, and is it Endothermic or Exothermic?",
      choices: [
        "Sublimation \u2014 Endothermic (absorbs Heat)",
        "Deposition \u2014 Exothermic (releases Heat)",
        "Condensation \u2014 Exothermic (releases Heat)",
        "Freezing \u2014 Endothermic (absorbs Heat)"
      ],
      correct: 0,
      explanation: "Brilliant! Solid \u2192 Gas is Sublimation, which is Endothermic because particles must absorb Heat to break free."
    },
    {
      prompt: "Water vapor in warm air forms frost crystals directly on a freezing window (Gas \u2192 Solid). Name this Phase Change!",
      choices: ["Sublimation", "Vaporization", "Deposition (Exothermic)", "Melting (Endothermic)"],
      correct: 2,
      explanation: "Correct! Gas \u2192 Solid is Deposition, an Exothermic change that releases Heat as particles lock into crystals."
    },
    {
      prompt: "Why is every Phase Change (melting, freezing, vaporization, condensation) classified as a Physical Change rather than a Chemical Change?",
      choices: [
        "Because a brand-new chemical substance is formed.",
        "Because the chemical identity (e.g., H\u2082O) stays the same\u2014only particle spacing and energy change.",
        "Because mass is destroyed during boiling.",
        "Because phase changes can never be reversed."
      ],
      correct: 1,
      explanation: "Yes! Ice, liquid water, and steam are all still H\u2082O\u2014making every Phase Change a reversible Physical Change."
    }
  ];
  var SEGMENTS = [
    { id: "A", x1: 0.12, y1: 0.84, x2: 0.25, y2: 0.68, color: "#3B82F6", label: "A" },
    { id: "B", x1: 0.25, y1: 0.68, x2: 0.44, y2: 0.68, color: "#06B6D4", label: "B" },
    { id: "C", x1: 0.44, y1: 0.68, x2: 0.62, y2: 0.3, color: "#10B981", label: "C" },
    { id: "D", x1: 0.62, y1: 0.3, x2: 0.83, y2: 0.3, color: "#F59E0B", label: "D" },
    { id: "E", x1: 0.83, y1: 0.3, x2: 0.94, y2: 0.14, color: "#EC4899", label: "E" }
  ];
  function mountStation2(container, cb) {
    let phase = "curve";
    let curveIdx = 0;
    let quizIdx = 0;
    let destroyed = false;
    function render() {
      if (destroyed) return;
      if (phase === "curve") renderCurvePhase();
      else renderQuizPhase();
    }
    function renderCurvePhase() {
      const task = CURVE_TASKS[curveIdx];
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-coral">Part 1 of 2: Interactive Heating Curve (${curveIdx + 1}/${CURVE_TASKS.length})</span>
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>
        <p class="mm-instruction">${task.prompt}</p>
        <div class="s2-curve-wrap">
          <canvas id="s2-curve-canvas" width="640" height="270"></canvas>
          <div class="s2-seg-buttons">
            ${SEGMENTS.map(
        (s) => `
              <button type="button" class="mm-btn mm-btn-sm s2-seg-btn" data-seg="${s.id}" style="background:${s.color};color:#fff">
                Segment ${s.id}
              </button>
            `
      ).join("")}
          </div>
        </div>
        <div class="mm-feedback" id="s2-feedback">Click directly on the graph line OR tap a Segment button (A\u2013E).</div>
      </div>
    `;
      const canvas = container.querySelector("#s2-curve-canvas");
      drawCurve(canvas, null);
      let locked = false;
      const handlePick = (segId, clientX, clientY) => {
        if (locked) return;
        const fb = container.querySelector("#s2-feedback");
        if (segId === task.targetSegment) {
          locked = true;
          drawCurve(canvas, segId);
          fb.textContent = task.explanation;
          fb.className = "mm-feedback is-success";
          cb.awardPoints(125, task.explanation, clientX, clientY);
          setTimeout(() => {
            if (destroyed) return;
            curveIdx++;
            if (curveIdx >= CURVE_TASKS.length) {
              phase = "quiz";
            }
            cb.nextTurn();
            render();
          }, 950);
        } else {
          fb.textContent = "Not that segment! Remember: flat horizontal plateaus are Phase Changes (0\xB0C melting, 100\xB0C boiling); sloped segments are single states warming up.";
          fb.className = "mm-feedback is-error";
          cb.recordMiss("Try another segment on the heating curve!");
        }
      };
      canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        let best = "A";
        let bestDist = Infinity;
        for (const s of SEGMENTS) {
          const mx = (s.x1 + s.x2) * 0.5;
          const my = (s.y1 + s.y2) * 0.5;
          const d = Math.hypot(nx - mx, ny - my);
          if (d < bestDist) {
            bestDist = d;
            best = s.id;
          }
        }
        audio.play("click");
        handlePick(best, e.clientX, e.clientY);
      });
      container.querySelectorAll(".s2-seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.play("click");
          const rect = btn.getBoundingClientRect();
          handlePick(
            btn.dataset.seg,
            rect.left + rect.width / 2,
            rect.top
          );
        });
      });
    }
    function drawCurve(canvas, highlight) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1;
      for (let x = 70; x < w - 20; x += 45) {
        ctx.beginPath();
        ctx.moveTo(x, 18);
        ctx.lineTo(x, h - 38);
        ctx.stroke();
      }
      for (let y = 30; y < h - 38; y += 36) {
        ctx.beginPath();
        ctx.moveTo(70, y);
        ctx.lineTo(w - 20, y);
        ctx.stroke();
      }
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(70, 0.68 * h);
      ctx.lineTo(w - 20, 0.68 * h);
      ctx.moveTo(70, 0.3 * h);
      ctx.lineTo(w - 20, 0.3 * h);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#1B254B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(70, 18);
      ctx.lineTo(70, h - 38);
      ctx.lineTo(w - 20, h - 38);
      ctx.stroke();
      ctx.fillStyle = "#1B254B";
      ctx.font = '700 13px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText("100\xB0C", 64, 0.3 * h + 4);
      ctx.fillText("0\xB0C", 64, 0.68 * h + 4);
      ctx.fillText("-20\xB0C", 64, 0.84 * h + 4);
      ctx.textAlign = "center";
      ctx.font = '700 13px "Varela Round", sans-serif';
      ctx.fillText("Time / Thermal Energy Added (Endothermic \u2192)", w * 0.54, h - 12);
      for (const s of SEGMENTS) {
        const x1 = s.x1 * w;
        const y1 = s.y1 * h;
        const x2 = s.x2 * w;
        const y2 = s.y2 * h;
        const isHi = highlight === s.id;
        ctx.save();
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = isHi ? 14 : 10;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = isHi ? 9 : 6;
        ctx.stroke();
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5 - 20;
        ctx.beginPath();
        ctx.arc(mx, my, 14, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = '700 14px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(s.label, mx, my + 0.5);
        ctx.restore();
      }
    }
    function renderQuizPhase() {
      const q = PHASE_QUESTIONS[quizIdx];
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-coral">Part 2 of 2: Phase Transitions (${quizIdx + 1}/${PHASE_QUESTIONS.length})</span>
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>
        <div class="mm-question-card">
          <div class="mm-question-text">${q.prompt}</div>
          <div class="mm-choices">
            ${q.choices.map(
        (ch, i) => `
              <button type="button" class="mm-choice-btn" data-idx="${i}">
                <span class="mm-choice-letter">${String.fromCharCode(65 + i)}</span>
                <span>${ch}</span>
              </button>
            `
      ).join("")}
          </div>
          <div class="mm-feedback" id="s2-q-feedback">Choose the correct phase change rule.</div>
        </div>
      </div>
    `;
      let locked = false;
      container.querySelectorAll(".mm-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const idx = Number(btn.dataset.idx);
          const rect = btn.getBoundingClientRect();
          const fb = container.querySelector("#s2-q-feedback");
          if (idx === q.correct) {
            locked = true;
            btn.classList.add("is-correct");
            fb.textContent = q.explanation;
            fb.className = "mm-feedback is-success";
            cb.awardPoints(125, q.explanation, rect.left + rect.width / 2, rect.top);
            setTimeout(() => {
              if (destroyed) return;
              quizIdx++;
              if (quizIdx >= PHASE_QUESTIONS.length) {
                cb.onComplete(2);
              } else {
                cb.nextTurn();
                renderQuizPhase();
              }
            }, 950);
          } else {
            btn.classList.add("is-wrong");
            fb.textContent = "Not quite! Check Endothermic (absorbs heat) vs. Exothermic (releases heat).";
            fb.className = "mm-feedback is-error";
            cb.recordMiss("Try again!");
          }
        });
      });
    }
    render();
    return () => {
      destroyed = true;
    };
  }

  // src/stations/station3_tools.ts
  var TOOL_TASKS = [
    {
      type: "cylinder",
      title: "Graduated Cylinder Meniscus Reading",
      prompt: "Read the liquid volume at the BOTTOM of the curved meniscus in this graduated cylinder (mL).",
      choices: ["34 mL", "36 mL", "38 mL", "40 mL"],
      correct: 1,
      explanation: "Spot on! Always read a graduated cylinder at eye level from the lowest point (bottom) of the meniscus: 36 mL."
    },
    {
      type: "thermometer",
      title: "Dual Celsius / Kelvin Thermometer",
      prompt: "Read the Celsius temperature on the lab thermometer and convert it to Kelvin (K = \xB0C + 273).",
      choices: ["20\xB0C / 293 K", "25\xB0C / 298 K", "30\xB0C / 303 K", "35\xB0C / 308 K"],
      correct: 1,
      explanation: "Correct! The red column sits right at 25\xB0C, and 25 + 273 = 298 K."
    },
    {
      type: "balance",
      title: "Closed-System Balance & Conservation of Matter",
      prompt: "A sealed flask holds 45.0 g of vinegar and 15.0 g of baking soda (60.0 g total). After they react and fizz into CO\u2082 gas inside the SEALED flask, what does the balance read?",
      choices: ["45.0 g (gas weighs nothing)", "52.5 g (some mass vanishes)", "60.0 g (total mass is conserved)", "75.0 g (bubbles add mass)"],
      correct: 2,
      explanation: "Yes! By the Law of Conservation of Matter, total mass in a closed system stays exactly 60.0 g before and after a Chemical Change."
    },
    {
      type: "match",
      title: "Lab Equipment Purpose Match",
      prompt: "A student needs to find the volume of an irregular metal rock using water displacement. Which lab tool gives the most accurate volume measurement?",
      choices: [
        "Triple-Beam Balance",
        "Graduated Cylinder",
        "Celsius Thermometer",
        "Bunsen Burner"
      ],
      correct: 1,
      explanation: "Correct! A Graduated Cylinder accurately measures liquid volume and irregular solid volume via water displacement (V_final \u2212 V_initial)."
    }
  ];
  function mountStation3(container, cb) {
    let idx = 0;
    let destroyed = false;
    function render() {
      if (destroyed) return;
      const task = TOOL_TASKS[idx];
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-purple">Lab Instrument ${idx + 1}/${TOOL_TASKS.length}: ${task.title}</span>
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>
        <div class="s3-layout">
          <div class="s3-visual">
            <canvas id="s3-canvas" width="260" height="230"></canvas>
          </div>
          <div class="s3-qa">
            <div class="mm-question-text">${task.prompt}</div>
            <div class="mm-choices">
              ${task.choices.map(
        (ch, i) => `
                <button type="button" class="mm-choice-btn" data-idx="${i}">
                  <span class="mm-choice-letter">${String.fromCharCode(65 + i)}</span>
                  <span>${ch}</span>
                </button>
              `
      ).join("")}
            </div>
            <div class="mm-feedback" id="s3-feedback">Inspect the instrument carefully before answering!</div>
          </div>
        </div>
      </div>
    `;
      const canvas = container.querySelector("#s3-canvas");
      drawInstrument(canvas, task.type);
      let locked = false;
      container.querySelectorAll(".mm-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const pick = Number(btn.dataset.idx);
          const rect = btn.getBoundingClientRect();
          const fb = container.querySelector("#s3-feedback");
          if (pick === task.correct) {
            locked = true;
            btn.classList.add("is-correct");
            fb.textContent = task.explanation;
            fb.className = "mm-feedback is-success";
            cb.awardPoints(125, task.explanation, rect.left + rect.width / 2, rect.top);
            setTimeout(() => {
              if (destroyed) return;
              idx++;
              if (idx >= TOOL_TASKS.length) {
                cb.onComplete(3);
              } else {
                cb.nextTurn();
                render();
              }
            }, 950);
          } else {
            btn.classList.add("is-wrong");
            fb.textContent = "Check the scale markings closely and try again!";
            fb.className = "mm-feedback is-error";
            cb.recordMiss("Take another close look at the instrument!");
          }
        });
      });
    }
    function drawInstrument(canvas, type) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);
      if (type === "cylinder") {
        const cx = w * 0.5;
        const topY = 26;
        const botY = 198;
        const cylW = 76;
        ctx.fillStyle = "#CBD5E1";
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cx - 56, botY, 112, 16, 6);
        ctx.fill();
        ctx.stroke();
        const valToY = (ml) => botY - 10 - (ml - 20) / 30 * (botY - topY - 26);
        const y36 = valToY(36);
        const y37 = valToY(37.4);
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.moveTo(cx - cylW / 2 + 2, y37);
        ctx.quadraticCurveTo(cx, y36 + 7, cx + cylW / 2 - 2, y37);
        ctx.lineTo(cx + cylW / 2 - 2, botY);
        ctx.lineTo(cx - cylW / 2 + 2, botY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#0284C7";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - cylW / 2 + 3, y37);
        ctx.quadraticCurveTo(cx, y36 + 7, cx + cylW / 2 - 3, y37);
        ctx.stroke();
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 3;
        ctx.strokeRect(cx - cylW / 2, topY, cylW, botY - topY);
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.fillStyle = "#1B254B";
        ctx.textAlign = "left";
        for (let ml = 20; ml <= 50; ml += 2) {
          const y = valToY(ml);
          const major = ml % 10 === 0;
          ctx.beginPath();
          ctx.moveTo(cx - cylW / 2, y);
          ctx.lineTo(cx - cylW / 2 + (major ? 22 : 12), y);
          ctx.strokeStyle = "#1B254B";
          ctx.lineWidth = major ? 2.5 : 1.5;
          ctx.stroke();
          if (major) {
            ctx.fillText(`${ml}`, cx + cylW / 2 + 8, y + 4);
          }
        }
        ctx.strokeStyle = "#E11D48";
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - cylW / 2 - 26, y36 + 3.5);
        ctx.lineTo(cx + cylW / 2 + 4, y36 + 3.5);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (type === "thermometer") {
        const cx = w * 0.45;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cx - 14, 22, 28, 152, 14);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, 186, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#EF4444";
        ctx.fill();
        ctx.stroke();
        const cToY = (c) => 160 - c / 50 * 125;
        const y25 = cToY(25);
        ctx.fillStyle = "#EF4444";
        ctx.fillRect(cx - 6, y25, 12, 180 - y25);
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.fillStyle = "#1B254B";
        ctx.textAlign = "left";
        for (let c = 0; c <= 50; c += 5) {
          const y = cToY(c);
          const major = c % 10 === 0;
          ctx.beginPath();
          ctx.moveTo(cx + 14, y);
          ctx.lineTo(cx + (major ? 28 : 22), y);
          ctx.strokeStyle = "#1B254B";
          ctx.lineWidth = major ? 2.5 : 1.5;
          ctx.stroke();
          if (major) {
            ctx.fillText(`${c}\xB0C`, cx + 32, y + 4);
          }
        }
        ctx.textAlign = "center";
        ctx.fillStyle = "#0284C7";
        ctx.fillText("K = \xB0C + 273", w * 0.5, 220);
      } else if (type === "balance") {
        const cx = w * 0.5;
        ctx.fillStyle = "#E2E8F0";
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(cx - 88, 142, 176, 62, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#94A3B8";
        ctx.beginPath();
        ctx.roundRect(cx - 64, 130, 128, 12, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#0F172A";
        ctx.beginPath();
        ctx.roundRect(cx - 56, 156, 112, 34, 6);
        ctx.fill();
        ctx.fillStyle = "#4ADE80";
        ctx.font = '700 18px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.fillText("??.? g", cx, 179);
        ctx.beginPath();
        ctx.moveTo(cx - 14, 52);
        ctx.lineTo(cx + 14, 52);
        ctx.lineTo(cx + 42, 128);
        ctx.lineTo(cx - 42, 128);
        ctx.closePath();
        ctx.fillStyle = "#E0F2FE";
        ctx.fill();
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 28, 94);
        ctx.lineTo(cx + 28, 94);
        ctx.lineTo(cx + 40, 126);
        ctx.lineTo(cx - 40, 126);
        ctx.closePath();
        ctx.fillStyle = "#38BDF8";
        ctx.fill();
        ctx.fillStyle = "#FF6B6B";
        ctx.beginPath();
        ctx.roundRect(cx - 16, 36, 32, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1B254B";
        ctx.font = '700 12px "Varela Round", sans-serif';
        ctx.fillText("SEALED CLOSED SYSTEM", cx, 24);
      } else {
        const cx = w * 0.5;
        ctx.fillStyle = "#FEF3C7";
        ctx.strokeStyle = "#1B254B";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(22, 22, w - 44, h - 44, 16);
        ctx.fill();
        ctx.stroke();
        ctx.font = "64px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("\u{1F9EA} + \u{1FAA8}", cx, 118);
        ctx.fillStyle = "#1B254B";
        ctx.font = '700 14px "Varela Round", sans-serif';
        ctx.fillText("Irregular Rock Volume", cx, 162);
        ctx.font = '700 12px "Space Mono", monospace';
        ctx.fillText("V_rock = V_final - V_initial", cx, 184);
      }
    }
    render();
    return () => {
      destroyed = true;
    };
  }

  // src/stations/station4_density.ts
  var CASES = [
    {
      title: "Unknown Sample #1",
      massG: 54,
      volumeCm3: 20,
      color: "Silvery-gray",
      meltingPointC: 660,
      expectedDensity: 2.7,
      expectedSubstance: "Aluminum",
      floats: false,
      prompt: "Calculate D = m / V, predict whether it floats or sinks in water (1.0 g/cm\xB3), and identify the pure substance!"
    },
    {
      title: "Unknown Sample #2",
      massG: 15,
      volumeCm3: 20,
      color: "Tan / Brown",
      meltingPointC: 300,
      expectedDensity: 0.75,
      expectedSubstance: "Oak Wood",
      floats: true,
      prompt: "Calculate D = m / V for this lighter sample, predict float or sink, and identify it from the Property Table!"
    },
    {
      title: "Unknown Sample #3",
      massG: 89.6,
      volumeCm3: 10,
      color: "Reddish-orange",
      meltingPointC: 1085,
      expectedDensity: 8.96,
      expectedSubstance: "Copper",
      floats: false,
      prompt: "This reddish-orange metal conducts electricity superbly for lab wiring. Calculate its density and identify the pure substance!"
    }
  ];
  function mountStation4(container, cb) {
    let caseIdx = 0;
    let destroyed = false;
    function render() {
      if (destroyed) return;
      const c = CASES[caseIdx];
      const substanceChoices = ["Oak Wood", "Ice (Solid Water)", "Aluminum", "Iron", "Copper", "Gold"];
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-amber">Case ${caseIdx + 1}/${CASES.length}: ${c.title}</span>
          <span class="mm-pill mm-pill-teal">Formula: D = m / V</span>
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>
        <p class="mm-instruction">${c.prompt}</p>

        <div class="s4-grid">
          <div class="s4-left">
            <div class="s4-data-box">
              <div class="s4-stat"><span>Mass (m)</span><strong>${c.massG} g</strong></div>
              <div class="s4-stat"><span>Volume (V)</span><strong>${c.volumeCm3} cm\xB3</strong></div>
              <div class="s4-stat"><span>Color</span><strong>${c.color}</strong></div>
              <div class="s4-stat"><span>Melting Pt</span><strong>${c.meltingPointC}\xB0C</strong></div>
            </div>
            <canvas id="s4-tank" width="240" height="145"></canvas>
          </div>

          <div class="s4-right">
            <div class="s4-form-row">
              <label for="s4-density-input">1. Density (g/cm\xB3):</label>
              <input id="s4-density-input" type="number" step="0.01" placeholder="e.g. 2.7" class="mm-input" />
            </div>

            <div class="s4-form-row">
              <label>2. In Water (1.0 g/cm\xB3):</label>
              <div class="s4-toggle-group">
                <button type="button" class="mm-chip" data-buoy="float">\u{1F30A} Floats (D &lt; 1.0)</button>
                <button type="button" class="mm-chip" data-buoy="sink">\u2693 Sinks (D &gt; 1.0)</button>
              </div>
            </div>

            <div class="s4-form-row">
              <label for="s4-sub-select">3. Pure Substance ID:</label>
              <select id="s4-sub-select" class="mm-input">
                <option value="">-- Select from Property Table --</option>
                ${substanceChoices.map((s) => `<option value="${s}">${s}</option>`).join("")}
              </select>
            </div>

            <div class="s4-actions">
              <button type="button" class="mm-btn mm-btn-primary" id="s4-submit">Verify Analysis \u2713</button>
              <button type="button" class="mm-btn mm-btn-secondary" id="s4-open-table">\u{1F4F1} Open Property Table</button>
            </div>
            <div class="mm-feedback" id="s4-feedback">Use D = m / V and check the Reference Property Table below or in your Tablet!</div>
          </div>
        </div>

        <div class="s4-mini-table">
          <table>
            <thead>
              <tr><th>Substance</th><th>Density (g/cm\xB3)</th><th>Color</th><th>Melting Pt</th></tr>
            </thead>
            <tbody>
              ${SUBSTANCE_TABLE.filter((s) => substanceChoices.includes(s.name)).map(
        (s) => `
                <tr>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.density}</td>
                  <td>${s.color}</td>
                  <td>${s.meltingPointC}\xB0C</td>
                </tr>
              `
      ).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
      const tankCanvas = container.querySelector("#s4-tank");
      drawTank(tankCanvas, null, c.color);
      let chosenBuoy = null;
      container.querySelectorAll(".mm-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          container.querySelectorAll(".mm-chip").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          chosenBuoy = btn.dataset.buoy;
          drawTank(tankCanvas, chosenBuoy === "float", c.color);
        });
      });
      container.querySelector("#s4-open-table")?.addEventListener("click", () => {
        cb.openTablet("table");
      });
      let locked = false;
      container.querySelector("#s4-submit")?.addEventListener("click", (e) => {
        if (locked) return;
        const dInput = container.querySelector("#s4-density-input");
        const sSelect = container.querySelector("#s4-sub-select");
        const fb = container.querySelector("#s4-feedback");
        const val = parseFloat(dInput.value);
        const densityOk = !isNaN(val) && Math.abs(val - c.expectedDensity) < 0.08;
        const buoyOk = chosenBuoy === (c.floats ? "float" : "sink");
        const subOk = sSelect.value === c.expectedSubstance;
        if (densityOk && buoyOk && subOk) {
          locked = true;
          drawTank(tankCanvas, c.floats, c.color);
          const msg = `Verified! D = ${c.massG} / ${c.volumeCm3} = ${c.expectedDensity} g/cm\xB3 \u2192 ${c.expectedSubstance} (${c.floats ? "Floats" : "Sinks"} in water)!`;
          fb.textContent = msg;
          fb.className = "mm-feedback is-success";
          const btn = e.currentTarget;
          const rect = btn.getBoundingClientRect();
          cb.awardPoints(160, msg, rect.left + rect.width / 2, rect.top);
          setTimeout(() => {
            if (destroyed) return;
            caseIdx++;
            if (caseIdx >= CASES.length) {
              cb.onComplete(4);
            } else {
              cb.nextTurn();
              render();
            }
          }, 1050);
        } else {
          const hints = [];
          if (!densityOk) hints.push(`Check D = ${c.massG} \xF7 ${c.volumeCm3}`);
          if (!buoyOk) hints.push("Check float (D < 1.0) vs. sink (D > 1.0)");
          if (!subOk) hints.push("Match density & color in the Property Table");
          fb.textContent = `Almost! ${hints.join(" \u2022 ")}.`;
          fb.className = "mm-feedback is-error";
          cb.recordMiss("Recheck your density calculation or substance ID!");
        }
      });
    }
    function drawTank(canvas, floats, colorHint) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);
      const waterY = 52;
      ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
      ctx.fillRect(16, waterY, w - 32, h - waterY - 14);
      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(16, waterY);
      ctx.lineTo(w - 16, waterY);
      ctx.stroke();
      const blockColor = colorHint.includes("Red") ? "#EA580C" : colorHint.includes("Tan") ? "#B45309" : "#94A3B8";
      const by = floats === null ? 72 : floats ? waterY - 10 : h - 46;
      ctx.fillStyle = blockColor;
      ctx.strokeStyle = "#1B254B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(w / 2 - 24, by, 48, 30, 6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#1B254B";
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 14, w - 32, h - 28);
      ctx.fillStyle = "#1B254B";
      ctx.font = '700 11px "Space Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("Water: 1.0 g/cm\xB3", w / 2, 29);
    }
    render();
    return () => {
      destroyed = true;
    };
  }

  // src/stations/station5_hazard.ts
  var HAZARD_CARDS = [
    {
      title: "Before/After Beaker Log",
      detail: "Before: Clear liquid (22\xB0C) + white powder. After: Yellow solid precipitate forms, bubbles rise, temp jumps to 35\xB0C.",
      category: "chem_change",
      reason: "Gas bubbles, unexpected color/precipitate, and temperature shift prove a Chemical Change!"
    },
    {
      title: "Ice Cube Melting on Counter",
      detail: "Solid H\u2082O absorbs Heat and turns into liquid H\u2082O at 0\xB0C. Total mass in the sealed cup stays 50 g.",
      category: "phys_change",
      reason: "Every Phase Change is a Physical Change\u2014the substance is still H\u2082O!"
    },
    {
      title: "Flammable Ethanol Warning",
      detail: 'Label reads: "Ignites easily in the presence of oxygen and an open flame."',
      category: "chem_prop",
      reason: "Flammability describes how a substance reacts to form new substances\u2014a Chemical Property!"
    },
    {
      title: "Copper Density & Melting Point",
      detail: "Sample measures 8.96 g/cm\xB3, reddish-orange luster, and melts at 1085\xB0C.",
      category: "phys_prop",
      reason: "Density, color, and melting point are Physical Properties observed without changing identity!"
    },
    {
      title: "Iron Nail Rusting in Water",
      detail: "Silver-gray iron reacts with oxygen over 3 days to form flaky reddish-brown iron oxide.",
      category: "chem_change",
      reason: "Rusting creates a brand-new substance (iron oxide)\u2014a classic Chemical Change!"
    },
    {
      title: "Crushing Salt & Dissolving in Water",
      detail: "Coarse salt crystals are ground into powder and stirred into warm water until clear.",
      category: "phys_change",
      reason: "Grinding and dissolving change appearance without forming a new substance\u2014a Physical Change!"
    }
  ];
  var BINS = [
    { id: "phys_prop", label: "Physical Property", color: "#0284C7", icon: "\u{1F4CF}" },
    { id: "chem_prop", label: "Chemical Property", color: "#9333EA", icon: "\u{1F525}" },
    { id: "phys_change", label: "Physical Change", color: "#10B981", icon: "\u{1F9CA}" },
    { id: "chem_change", label: "Chemical Change", color: "#E11D48", icon: "\u{1F4A5}" }
  ];
  function mountStation5(container, cb) {
    let idx = 0;
    let timeLeft = 45 + cb.getGogglesBonusSec();
    let destroyed = false;
    let timer = null;
    function render() {
      if (destroyed) return;
      const card = HAZARD_CARDS[idx];
      const bonusTag = cb.getGogglesBonusSec() > 0 ? `<span class="mm-pill mm-pill-teal">\u{1F97D} Goggles +${cb.getGogglesBonusSec()}s</span>` : "";
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-green">Hazard Cleanup ${idx + 1}/${HAZARD_CARDS.length}</span>
          <span class="mm-pill mm-pill-warn" id="s5-timer">\u23F1 ${timeLeft}s</span>
          ${bonusTag}
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>

        <div class="s5-card-stage">
          <div class="s5-hazard-card">
            <div class="s5-card-badge">LAB INCIDENT #${idx + 1}</div>
            <div class="s5-card-title">${card.title}</div>
            <p class="s5-card-detail">${card.detail}</p>
          </div>
        </div>

        <div class="s5-bins">
          ${BINS.map(
        (b) => `
            <button type="button" class="s5-bin-btn" data-bin="${b.id}" style="--bin-color:${b.color}">
              <span class="s5-bin-icon">${b.icon}</span>
              <span class="s5-bin-label">${b.label}</span>
            </button>
          `
      ).join("")}
        </div>

        <div class="mm-feedback" id="s5-feedback">Rapidly sort this card into the right cleanup bin!</div>
      </div>
    `;
      let locked = false;
      container.querySelectorAll(".s5-bin-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const pick = btn.dataset.bin;
          const rect = btn.getBoundingClientRect();
          const fb = container.querySelector("#s5-feedback");
          if (pick === card.category) {
            locked = true;
            btn.classList.add("is-correct");
            fb.textContent = card.reason;
            fb.className = "mm-feedback is-success";
            const speedBonus = timeLeft > 20 ? 30 : 0;
            cb.awardPoints(110 + speedBonus, card.reason, rect.left + rect.width / 2, rect.top);
            setTimeout(() => {
              if (destroyed) return;
              idx++;
              if (idx >= HAZARD_CARDS.length) {
                if (timer) clearInterval(timer);
                cb.onComplete(5);
              } else {
                cb.nextTurn();
                render();
              }
            }, 850);
          } else {
            btn.classList.add("is-wrong");
            fb.textContent = "Not that bin! Ask: Does it describe a trait (Property) or an event (Change)? Does a NEW substance form (Chemical)?";
            fb.className = "mm-feedback is-error";
            cb.recordMiss("Try a different classification bin!");
          }
        });
      });
    }
    timer = window.setInterval(() => {
      if (destroyed) return;
      if (timeLeft > 0) {
        timeLeft--;
        const el = container.querySelector("#s5-timer");
        if (el) el.textContent = `\u23F1 ${timeLeft}s`;
        if (timeLeft <= 5 && timeLeft > 0) audio.play("tick");
      }
    }, 1e3);
    render();
    return () => {
      destroyed = true;
      if (timer) clearInterval(timer);
    };
  }

  // src/stations/station6_kinetic.ts
  var QUESTIONS = [
    {
      scenario: "Steam condensing into liquid droplets on a cold mirror",
      tempMode: "cooling",
      prompt: "During Condensation (Gas \u2192 Liquid), is thermal energy (Heat) ADDED or REMOVED, and is it Endothermic or Exothermic?",
      choices: [
        "Heat is ADDED (Endothermic); particles speed up.",
        "Heat is REMOVED (Exothermic); particles slow down and move closer together.",
        "No Heat changes; only mass decreases.",
        "Heat is ADDED (Exothermic); particles freeze instantly."
      ],
      correct: 1,
      explanation: "Correct! Condensation releases Heat to the surroundings (Exothermic), slowing gas particles so they form a liquid."
    },
    {
      scenario: "Chemical Instant Cold Pack activated for a sports injury",
      tempMode: "coldpack",
      prompt: "When you squeeze an instant cold pack, it feels freezing cold to your skin. What kind of thermal energy device is this?",
      choices: [
        "Endothermic \u2014 it absorbs Heat from your skin and surroundings.",
        "Exothermic \u2014 it releases Heat into your skin.",
        "A Physical Property with zero kinetic energy.",
        "A device that destroys matter to cool down."
      ],
      correct: 0,
      explanation: "Spot on! An instant cold pack is Endothermic\u2014it absorbs Heat from your skin, making your skin feel cold."
    },
    {
      scenario: "Heating a beaker of water from 20\xB0C (293 K) to 80\xB0C (353 K)",
      tempMode: "heating",
      prompt: "Using Kinetic Theory, how does raising the Temperature from 20\xB0C to 80\xB0C affect the water molecules?",
      choices: [
        "Molecules vibrate in fixed positions and stop colliding.",
        "Average kinetic energy increases, so molecules move faster and collide more forcefully.",
        "Molecules shrink in mass and lose thermal energy.",
        "Water undergoes a Chemical Change into oxygen gas."
      ],
      correct: 1,
      explanation: "Yes! Higher Temperature directly means higher average kinetic energy\u2014molecules zip around faster!"
    },
    {
      scenario: "A warm mug of cocoa (70\xB0C) placed in a cool room (20\xB0C)",
      tempMode: "heatflow",
      prompt: "Which way does Heat (thermal energy) flow between the warm cocoa and the cooler classroom air?",
      choices: [
        "Cold flows from the room into the cocoa.",
        "Heat flows from the warmer cocoa to the cooler air until both reach the same Temperature.",
        "Heat flows from the cooler air into the warmer cocoa.",
        "Heat never moves between liquids and gases."
      ],
      correct: 1,
      explanation: "Nailed it! Heat ALWAYS transfers from warmer matter to cooler matter until thermal equilibrium is reached."
    }
  ];
  function mountStation6(container, cb) {
    let idx = 0;
    let destroyed = false;
    let rafId = 0;
    const particles = Array.from({ length: 18 }, (_, i) => ({
      x: 20 + i % 6 * 36,
      y: 22 + Math.floor(i / 6) * 32,
      vx: (Math.random() - 0.5) * 100,
      vy: (Math.random() - 0.5) * 100
    }));
    function render() {
      if (destroyed) return;
      const q = QUESTIONS[idx];
      container.innerHTML = `
      <div class="mm-station-body">
        <div class="mm-step-bar">
          <span class="mm-pill mm-pill-pink">Kinetic Battle ${idx + 1}/${QUESTIONS.length}</span>
          <span class="mm-pill" style="background:${cb.activeTeamColor()};color:#fff">${cb.activeTeamName()}</span>
        </div>

        <div class="s6-sim-banner">
          <canvas id="s6-sim-canvas" width="240" height="118"></canvas>
          <div class="s6-sim-meta">
            <div class="s6-sim-tag">THERMAL MONITOR</div>
            <div class="s6-sim-title">${q.scenario}</div>
            <div class="s6-sim-sub">Watch particle kinetic energy & heat transfer!</div>
          </div>
        </div>

        <div class="mm-question-card">
          <div class="mm-question-text">${q.prompt}</div>
          <div class="mm-choices">
            ${q.choices.map(
        (ch, i) => `
              <button type="button" class="mm-choice-btn" data-idx="${i}">
                <span class="mm-choice-letter">${String.fromCharCode(65 + i)}</span>
                <span>${ch}</span>
              </button>
            `
      ).join("")}
          </div>
          <div class="mm-feedback" id="s6-feedback">Analyze particle motion and thermal energy direction!</div>
        </div>
      </div>
    `;
      let locked = false;
      container.querySelectorAll(".mm-choice-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const pick = Number(btn.dataset.idx);
          const rect = btn.getBoundingClientRect();
          const fb = container.querySelector("#s6-feedback");
          if (pick === q.correct) {
            locked = true;
            btn.classList.add("is-correct");
            fb.textContent = q.explanation;
            fb.className = "mm-feedback is-success";
            cb.awardPoints(135, q.explanation, rect.left + rect.width / 2, rect.top);
            setTimeout(() => {
              if (destroyed) return;
              idx++;
              if (idx >= QUESTIONS.length) {
                cb.onComplete(6);
              } else {
                cb.nextTurn();
                render();
              }
            }, 950);
          } else {
            btn.classList.add("is-wrong");
            fb.textContent = "Check your Digital Reference Tablet: Endothermic = Heat IN, Exothermic = Heat OUT!";
            fb.className = "mm-feedback is-error";
            cb.recordMiss("Try again!");
          }
        });
      });
    }
    let lastT = performance.now();
    function animate(now) {
      if (destroyed) return;
      const dt = Math.min(0.05, (now - lastT) / 1e3);
      lastT = now;
      const canvas = container.querySelector("#s6-sim-canvas");
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const q = QUESTIONS[idx];
          const speedMult = q.tempMode === "heating" ? 2.1 : q.tempMode === "cooling" ? 0.65 : q.tempMode === "coldpack" ? 0.8 : 1.4;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = q.tempMode === "coldpack" ? "#E0F2FE" : "#FFF7ED";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          for (const p of particles) {
            p.x += p.vx * dt * speedMult;
            p.y += p.vy * dt * speedMult;
            if (p.x < 10 || p.x > canvas.width - 10) p.vx *= -1;
            if (p.y < 10 || p.y > canvas.height - 10) p.vy *= -1;
            p.x = Math.max(10, Math.min(canvas.width - 10, p.x));
            p.y = Math.max(10, Math.min(canvas.height - 10, p.y));
            ctx.beginPath();
            ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = q.tempMode === "heating" || q.tempMode === "heatflow" ? "#F97316" : "#0284C7";
            ctx.fill();
            ctx.strokeStyle = "#1B254B";
            ctx.lineWidth = 1.8;
            ctx.stroke();
          }
          ctx.strokeStyle = "#1B254B";
          ctx.lineWidth = 3;
          ctx.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);
        }
      }
      rafId = requestAnimationFrame(animate);
    }
    render();
    rafId = requestAnimationFrame(animate);
    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
    };
  }

  // src/main.ts
  var MatterMayhemGame = class {
    boardCanvas;
    confettiCanvas;
    uiRoot;
    board;
    confetti;
    state;
    setupTeamCount = 2;
    setupTeamNames = TEAM_PRESETS.map((t) => t.name);
    setupMinutes = 15;
    tabletTab = "clues";
    paused = false;
    toastText = "";
    toastTimer = 0;
    activeStationCleanup = null;
    lastRafTime = performance.now();
    lastHudSecond = -1;
    constructor() {
      this.boardCanvas = document.getElementById("board-canvas");
      this.confettiCanvas = document.getElementById("confetti-canvas");
      this.uiRoot = document.getElementById("ui-root");
      this.board = new LabBoardRenderer(this.boardCanvas);
      this.confetti = new ConfettiSystem(this.confettiCanvas);
      this.state = this.createInitialState();
      this.bindEvents();
      this.exposeHandle();
      void this.hydrateBestScore();
      this.renderUI();
      requestAnimationFrame((t) => this.loop(t));
    }
    createInitialState() {
      const teams = this.buildTeams();
      return {
        screen: "title",
        score: 0,
        lives: 3,
        timeRemainingSec: this.setupMinutes * 60,
        totalTimeSec: this.setupMinutes * 60,
        gogglesEquipped: true,
        activeTeamIndex: 0,
        teams,
        completedStations: [],
        unlockedClues: [],
        currentStationId: null,
        bossCompleted: false,
        muted: false,
        tabletOpen: false,
        player: { x: 0.18, y: 0.27 }
      };
    }
    buildTeams() {
      return Array.from({ length: this.setupTeamCount }, (_, i) => ({
        id: i,
        name: (this.setupTeamNames[i] || TEAM_PRESETS[i].name).trim() || TEAM_PRESETS[i].name,
        color: TEAM_PRESETS[i].color,
        accent: TEAM_PRESETS[i].accent,
        score: 0,
        streak: 0,
        correctCount: 0,
        attemptsCount: 0
      }));
    }
    async hydrateBestScore() {
      const saved = await loadStorage("matter_mayhem_best_score");
      if (saved) {
      }
    }
    bindEvents() {
      const onResize = () => {
        this.board.resize();
        this.confetti.resize();
      };
      window.addEventListener("resize", onResize);
      this.boardCanvas.addEventListener("pointermove", (e) => {
        if (this.state.screen !== "board" || this.state.tabletOpen) {
          this.board.setHover(null);
          this.boardCanvas.style.cursor = "default";
          return;
        }
        const hit = this.board.hitTest(e.clientX, e.clientY);
        this.board.setHover(hit);
        this.boardCanvas.style.cursor = hit ? "pointer" : "default";
      });
      this.boardCanvas.addEventListener("pointerdown", (e) => {
        if (this.state.screen !== "board" || this.state.tabletOpen) return;
        audio.unlockAndStartBgm();
        const hit = this.board.hitTest(e.clientX, e.clientY);
        if (!hit) return;
        audio.play("click");
        if (hit.type === "station" && hit.stationId) {
          this.openStation(hit.stationId);
        } else if (hit.type === "boss") {
          if (this.state.completedStations.length >= STATIONS.length) {
            this.openBoss();
          } else {
            this.showToast(
              `Restore all 6 lab stations first (${this.state.completedStations.length}/6 complete)!`
            );
          }
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (this.state.tabletOpen) {
            this.state.tabletOpen = false;
            this.renderUI();
          } else if (this.state.screen === "station" || this.state.screen === "boss") {
            this.returnToBoard();
          }
        } else if (this.state.screen === "board" && !this.state.tabletOpen) {
          const num = parseInt(e.key, 10);
          if (num >= 1 && num <= 6) {
            audio.unlockAndStartBgm();
            this.openStation(num);
          }
        }
      });
    }
    exposeHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        openStation: (id) => this.openStation(id),
        openBoss: () => this.openBoss(),
        completeAllStationsForTest: () => {
          this.state.completedStations = STATIONS.map((s) => s.id);
          this.state.unlockedClues = STATIONS.map((s) => s.id);
          this.renderUI();
        }
      };
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.board.render(this.state);
      this.confetti.render();
      requestAnimationFrame((t) => this.loop(t));
    }
    step(dt) {
      this.board.update(dt);
      this.confetti.update(dt);
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastText = "";
          const toastEl = document.getElementById("mm-toast");
          if (toastEl) toastEl.remove();
        }
      }
      const activeGameplay = this.state.screen === "board" || this.state.screen === "station" || this.state.screen === "boss";
      if (activeGameplay && this.state.timeRemainingSec > 0) {
        this.state.timeRemainingSec = Math.max(0, this.state.timeRemainingSec - dt);
        const whole = Math.ceil(this.state.timeRemainingSec);
        if (whole !== this.lastHudSecond) {
          this.lastHudSecond = whole;
          const timerEl = document.getElementById("hud-timer-val");
          if (timerEl) {
            timerEl.textContent = this.formatClock(whole);
            timerEl.parentElement?.classList.toggle("is-urgent", whole <= 60);
          }
          if (whole <= 10 && whole > 0) {
            audio.play("tick");
          }
        }
        if (this.state.timeRemainingSec <= 0) {
          this.triggerGameOver();
        }
      }
    }
    formatClock(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    showToast(msg) {
      this.toastText = msg;
      this.toastTimer = 2.8;
      let el = document.getElementById("mm-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "mm-toast";
        el.className = "mm-toast";
        this.uiRoot.appendChild(el);
      }
      el.textContent = msg;
    }
    startMission() {
      audio.unlockAndStartBgm();
      audio.play("confetti");
      this.state.teams = this.buildTeams();
      this.state.activeTeamIndex = 0;
      this.state.score = 0;
      this.state.completedStations = [];
      this.state.unlockedClues = [];
      this.state.bossCompleted = false;
      this.state.totalTimeSec = this.setupMinutes * 60;
      this.state.timeRemainingSec = this.setupMinutes * 60;
      this.state.screen = "board";
      this.confetti.burst(window.innerWidth * 0.5, window.innerHeight * 0.35, 36);
      this.renderUI();
      this.showToast("Lab emergency! Click Station 1 (or any station) to begin restoring the lab!");
    }
    getStationCallbacks() {
      return {
        awardPoints: (points, feedback, burstX, burstY) => {
          const team = this.state.teams[this.state.activeTeamIndex];
          if (team) {
            team.score += points;
            team.streak += 1;
            team.correctCount += 1;
            team.attemptsCount += 1;
          }
          this.state.score = this.state.teams.reduce((sum, t) => sum + t.score, 0);
          audio.play("correct");
          audio.play("confetti");
          this.confetti.burst(burstX, burstY, 44);
          this.updateHudScoreboard();
          this.showToast(`+${points} pts (${team?.name ?? "Team"}): ${feedback.slice(0, 72)}`);
        },
        recordMiss: (feedback) => {
          const team = this.state.teams[this.state.activeTeamIndex];
          if (team) {
            team.streak = 0;
            team.attemptsCount += 1;
          }
          audio.play("wrong");
          this.showToast(feedback);
        },
        onComplete: (stationId) => {
          if (!this.state.completedStations.includes(stationId)) {
            this.state.completedStations.push(stationId);
            this.state.unlockedClues.push(stationId);
            const team = this.state.teams[this.state.activeTeamIndex];
            if (team) team.score += 150;
            this.state.score = this.state.teams.reduce((sum, t) => sum + t.score, 0);
          }
          audio.play("levelComplete");
          this.confetti.celebrationShower();
          const st = STATIONS.find((s) => s.id === stationId);
          this.returnToBoard();
          this.showToast(
            `Station ${stationId} Restored! New clue unlocked in Digital Reference Tablet: ${st?.clueTitle ?? ""}`
          );
        },
        getGogglesBonusSec: () => this.state.gogglesEquipped ? 15 : 0,
        openTablet: (tab) => {
          this.tabletTab = tab ?? "clues";
          this.state.tabletOpen = true;
          this.renderTabletOnly();
        },
        activeTeamName: () => this.state.teams[this.state.activeTeamIndex]?.name ?? "Team 1",
        activeTeamColor: () => this.state.teams[this.state.activeTeamIndex]?.color ?? "#00B8D9",
        nextTurn: () => {
          if (this.state.teams.length > 1) {
            this.state.activeTeamIndex = (this.state.activeTeamIndex + 1) % this.state.teams.length;
            this.updateHudScoreboard();
          }
        }
      };
    }
    openStation(stationId) {
      this.cleanupActiveStation();
      const meta = STATIONS.find((s) => s.id === stationId);
      if (!meta) return;
      this.state.currentStationId = stationId;
      this.state.screen = "station";
      this.state.player = { x: meta.bx, y: meta.by };
      this.renderUI();
      const mountTarget = document.getElementById("station-mount");
      if (!mountTarget) return;
      const cb = this.getStationCallbacks();
      if (stationId === 1) this.activeStationCleanup = mountStation1(mountTarget, cb);
      else if (stationId === 2) this.activeStationCleanup = mountStation2(mountTarget, cb);
      else if (stationId === 3) this.activeStationCleanup = mountStation3(mountTarget, cb);
      else if (stationId === 4) this.activeStationCleanup = mountStation4(mountTarget, cb);
      else if (stationId === 5) this.activeStationCleanup = mountStation5(mountTarget, cb);
      else if (stationId === 6) this.activeStationCleanup = mountStation6(mountTarget, cb);
    }
    openBoss() {
      this.cleanupActiveStation();
      this.state.currentStationId = null;
      this.state.screen = "boss";
      this.state.player = { x: 0.5, y: 0.5 };
      this.renderUI();
      const mountTarget = document.getElementById("station-mount");
      if (!mountTarget) return;
      this.activeStationCleanup = mountBossRound(mountTarget, this.getStationCallbacks(), () => {
        this.state.bossCompleted = true;
        this.cleanupActiveStation();
        this.state.screen = "victory";
        audio.play("levelComplete");
        this.confetti.celebrationShower();
        void saveStorage("matter_mayhem_best_score", String(this.state.score));
        this.renderUI();
      });
    }
    returnToBoard() {
      this.cleanupActiveStation();
      this.state.currentStationId = null;
      this.state.screen = "board";
      this.renderUI();
    }
    triggerGameOver() {
      this.cleanupActiveStation();
      this.state.screen = "gameover";
      audio.play("wrong");
      this.renderUI();
    }
    cleanupActiveStation() {
      if (this.activeStationCleanup) {
        this.activeStationCleanup();
        this.activeStationCleanup = null;
      }
    }
    updateHudScoreboard() {
      const sb = document.getElementById("hud-scoreboard");
      if (!sb) return;
      sb.innerHTML = this.renderScoreboardHtml();
    }
    renderScoreboardHtml() {
      return this.state.teams.map(
        (t, idx) => `
      <div class="team-badge ${idx === this.state.activeTeamIndex ? "is-active" : ""}">
        <span class="team-dot" style="background:${t.color}"></span>
        <span>${this.escapeHtml(t.name)}</span>
        <span class="team-badge-score">${t.score}</span>
      </div>
    `
      ).join("");
    }
    renderHudHtml() {
      const secs = Math.ceil(this.state.timeRemainingSec);
      const gogglesPill = this.state.gogglesEquipped ? `<span class="mm-pill mm-pill-teal">\u{1F97D} +15s</span>` : "";
      return `
      <div class="hud-bar pointer-auto">
        <div class="hud-group">
          <div class="hud-timer ${secs <= 60 ? "is-urgent" : ""}">
            \u23F1 <span id="hud-timer-val">${this.formatClock(secs)}</span>
          </div>
          <span class="mm-pill mm-pill-green">\u26A1 ${this.state.completedStations.length}/6 Restored</span>
          ${gogglesPill}
        </div>

        <div class="hud-scoreboard" id="hud-scoreboard">
          ${this.renderScoreboardHtml()}
        </div>

        <div class="hud-group">
          <button type="button" class="mm-btn mm-btn-sm mm-btn-secondary" id="btn-tablet">\u{1F4F1} Reference Tablet</button>
          <button type="button" class="mm-btn mm-btn-sm" id="btn-mute">${this.state.muted ? "\u{1F507} Muted" : "\u{1F50A} Audio"}</button>
        </div>
      </div>
    `;
    }
    renderTabletHtml() {
      if (!this.state.tabletOpen) return "";
      let content = "";
      if (this.tabletTab === "clues") {
        const unlocked = STATIONS.filter((s) => this.state.unlockedClues.includes(s.id));
        content = `
        <div class="mm-subhead">Essential Lab Formulas</div>
        ${FORMULAS.map(
          (f) => `
          <div class="tablet-card">
            <div class="tablet-card-head">
              <span class="tablet-term">${f.name}</span>
              <span class="tablet-formula">${f.expr}</span>
            </div>
            <p class="tablet-desc">${f.note}</p>
          </div>
        `
        ).join("")}
        <div class="mm-subhead" style="margin-top:8px">Unlocked Station Clues (${unlocked.length}/6)</div>
        ${unlocked.length === 0 ? `<div class="tablet-card"><p class="tablet-desc">Complete lab stations on the board to unlock science clues for the Final Boss Override!</p></div>` : unlocked.map(
          (s) => `
              <div class="tablet-card">
                <div class="tablet-card-head">
                  <span class="tablet-term">${s.icon} ${s.clueTitle}</span>
                  <span class="mm-pill mm-pill-blue">${s.solTag}</span>
                </div>
                <p class="tablet-desc">${s.clueText}</p>
              </div>
            `
        ).join("")}
      `;
      } else if (this.tabletTab === "vocab") {
        content = `
        <div class="mm-subhead">Key 8th-Grade Physical Science Terms (10)</div>
        ${VOCABULARY_TERMS.map(
          (v) => `
          <div class="tablet-card">
            <div class="tablet-card-head">
              <span class="tablet-term">${v.term}</span>
              <span class="mm-pill mm-pill-teal">${v.tag}</span>
            </div>
            <p class="tablet-desc">${v.definition}</p>
            <p class="tablet-example">Example: ${v.example}</p>
          </div>
        `
        ).join("")}
      `;
      } else {
        content = `
        <div class="mm-subhead">Pure Substance Property Table</div>
        <div class="tablet-card" style="padding:0;overflow:hidden">
          <table class="tablet-table">
            <thead>
              <tr><th>Substance</th><th>Density</th><th>Color</th><th>Melt Pt</th></tr>
            </thead>
            <tbody>
              ${SUBSTANCE_TABLE.map(
          (s) => `
                <tr>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.density} g/cm\xB3</td>
                  <td>${s.color}</td>
                  <td>${s.meltingPointC}\xB0C</td>
                </tr>
              `
        ).join("")}
            </tbody>
          </table>
        </div>
        <div class="tablet-card">
          <div class="tablet-term">Float vs. Sink Rule</div>
          <p class="tablet-desc">Water has a density of <strong>1.0 g/cm\xB3</strong>. Substances with D &lt; 1.0 float; substances with D &gt; 1.0 sink!</p>
        </div>
      `;
      }
      return `
      <div class="tablet-backdrop pointer-auto" id="tablet-backdrop">
        <div class="tablet-drawer">
          <div class="tablet-top">
            <div class="tablet-title">\u{1F4F1} Digital Reference Tablet</div>
            <button type="button" class="mm-btn mm-btn-sm" id="btn-close-tablet">\u2715 Close</button>
          </div>
          <div class="tablet-tabs">
            <button type="button" class="tablet-tab ${this.tabletTab === "clues" ? "is-active" : ""}" data-tab="clues">Formulas & Clues</button>
            <button type="button" class="tablet-tab ${this.tabletTab === "vocab" ? "is-active" : ""}" data-tab="vocab">10 Vocab Terms</button>
            <button type="button" class="tablet-tab ${this.tabletTab === "table" ? "is-active" : ""}" data-tab="table">Property Table</button>
          </div>
          <div class="tablet-body">${content}</div>
        </div>
      </div>
    `;
    }
    renderTabletOnly() {
      document.getElementById("tablet-backdrop")?.remove();
      if (!this.state.tabletOpen) return;
      const wrapper = document.createElement("div");
      wrapper.innerHTML = this.renderTabletHtml();
      const el = wrapper.firstElementChild;
      if (el) {
        this.uiRoot.appendChild(el);
        this.wireTabletHandlers();
      }
    }
    wireTabletHandlers() {
      document.getElementById("btn-close-tablet")?.addEventListener("click", () => {
        audio.play("click");
        this.state.tabletOpen = false;
        document.getElementById("tablet-backdrop")?.remove();
      });
      document.getElementById("tablet-backdrop")?.addEventListener("click", (e) => {
        if (e.target.id === "tablet-backdrop") {
          this.state.tabletOpen = false;
          document.getElementById("tablet-backdrop")?.remove();
        }
      });
      document.querySelectorAll(".tablet-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.play("click");
          this.tabletTab = btn.dataset.tab;
          this.renderTabletOnly();
        });
      });
    }
    wireHudHandlers() {
      document.getElementById("btn-tablet")?.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.play("click");
        this.state.tabletOpen = !this.state.tabletOpen;
        this.renderTabletOnly();
      });
      document.getElementById("btn-mute")?.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        this.state.muted = audio.toggleMute();
        const btn = document.getElementById("btn-mute");
        if (btn) btn.textContent = this.state.muted ? "\u{1F507} Muted" : "\u{1F50A} Audio";
      });
    }
    renderUI() {
      const s = this.state.screen;
      if (s === "title") {
        this.renderTitleScreen();
      } else if (s === "board") {
        this.renderBoardOverlay();
      } else if (s === "station" || s === "boss") {
        this.renderStationShell();
      } else if (s === "victory" || s === "gameover") {
        this.renderEndScreen(s === "victory");
      }
    }
    renderTitleScreen() {
      this.uiRoot.innerHTML = `
      <div class="title-backdrop pointer-auto">
        <div class="title-card">
          <div class="title-hero">
            <img src="assets/sprites/lab_mascot.png" alt="Lab Bot Mascot" class="title-mascot" />
            <div>
              <span class="title-kicker">\u{1F52C} 8TH-GRADE PHYSICAL SCIENCE ESCAPE</span>
              <h1 class="title-heading">MATTER MAYHEM</h1>
              <p class="title-sub">
                The science lab has malfunctioned! Race the clock across <strong>6 interactive lab stations</strong>\u2014mastering States of Matter, Phase Changes, Lab Tools, Density, Hazard Cleanup, and Kinetic Energy\u2014to unlock the <strong>Core Containment Override</strong>!
              </p>
            </div>
          </div>

          <div class="setup-grid">
            <div class="setup-panel">
              <div class="setup-label">
                <span>1. Choose Teams (1\u20134)</span>
                <span class="mm-pill mm-pill-blue">${this.setupTeamCount} ${this.setupTeamCount === 1 ? "Team" : "Teams"}</span>
              </div>
              <div class="team-count-row">
                ${[1, 2, 3, 4].map(
        (n) => `
                  <button type="button" class="count-btn ${this.setupTeamCount === n ? "is-active" : ""}" data-count="${n}">${n}</button>
                `
      ).join("")}
              </div>
              <div class="team-inputs">
                ${Array.from({ length: this.setupTeamCount }, (_, i) => {
        const preset = TEAM_PRESETS[i];
        return `
                    <div class="team-input-wrap">
                      <span class="team-dot" style="background:${preset.color}"></span>
                      <input type="text" maxlength="18" data-team-idx="${i}" value="${this.escapeHtml(
          this.setupTeamNames[i]
        )}" aria-label="Team ${i + 1} Name" />
                    </div>
                  `;
      }).join("")}
              </div>
            </div>

            <div class="setup-panel">
              <div class="setup-label"><span>2. Lab Gear & Timer</span></div>
              <div class="goggles-card ${this.state.gogglesEquipped ? "is-equipped" : ""}" id="toggle-goggles" role="button" tabindex="0">
                <img src="assets/sprites/safety_goggles.png" alt="Safety Goggles" class="goggles-img" />
                <div>
                  <div class="goggles-title">Safety Goggles: ${this.state.gogglesEquipped ? "EQUIPPED \u2713" : "OFF"}</div>
                  <div class="goggles-desc">Bonus: +15 extra seconds on drag-and-drop & timed cleanup drills!</div>
                </div>
              </div>

              <div class="setup-label" style="font-size:14px;margin-bottom:6px">Lab Countdown Clock</div>
              <div class="timer-row">
                ${[10, 15, 20].map(
        (m) => `
                  <button type="button" class="count-btn ${this.setupMinutes === m ? "is-active" : ""}" data-mins="${m}">${m}:00</button>
                `
      ).join("")}
              </div>
            </div>
          </div>

          <div class="title-footer">
            <span class="mm-pill mm-pill-teal">\u{1F4F1} Built-in Digital Reference Tablet included</span>
            <button type="button" class="mm-btn mm-btn-primary title-start-btn" id="btn-start-mission">
              \u{1F680} START LAB ESCAPE
            </button>
          </div>
        </div>
      </div>
    `;
      this.uiRoot.querySelectorAll("[data-count]").forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.unlockAndStartBgm();
          audio.play("click");
          this.setupTeamCount = Number(btn.dataset.count);
          this.renderTitleScreen();
        });
      });
      this.uiRoot.querySelectorAll("[data-team-idx]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.teamIdx);
          this.setupTeamNames[idx] = inp.value;
        });
      });
      this.uiRoot.querySelector("#toggle-goggles")?.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.play("click");
        this.state.gogglesEquipped = !this.state.gogglesEquipped;
        this.renderTitleScreen();
      });
      this.uiRoot.querySelectorAll("[data-mins]").forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.unlockAndStartBgm();
          audio.play("click");
          this.setupMinutes = Number(btn.dataset.mins);
          this.renderTitleScreen();
        });
      });
      this.uiRoot.querySelector("#btn-start-mission")?.addEventListener("click", () => {
        this.startMission();
      });
    }
    renderBoardOverlay() {
      const allDone = this.state.completedStations.length >= STATIONS.length;
      this.uiRoot.innerHTML = `
      ${this.renderHudHtml()}
      <div class="board-bottom-bar pointer-auto">
        ${STATIONS.map((s) => {
        const done = this.state.completedStations.includes(s.id);
        return `
            <button type="button" class="station-quick-btn ${done ? "is-done" : ""}" data-open-station="${s.id}">
              ${done ? "\u2713" : s.icon} ${s.shortTitle}
            </button>
          `;
      }).join("")}
        <button type="button" class="station-quick-btn is-boss" id="btn-quick-boss" ${allDone ? "" : "disabled"}>
          \u{1F6A8} Core Override (${this.state.completedStations.length}/6)
        </button>
      </div>
      ${this.renderTabletHtml()}
    `;
      this.wireHudHandlers();
      this.wireTabletHandlers();
      this.uiRoot.querySelectorAll("[data-open-station]").forEach((btn) => {
        btn.addEventListener("click", () => {
          audio.unlockAndStartBgm();
          audio.play("click");
          this.openStation(Number(btn.dataset.openStation));
        });
      });
      this.uiRoot.querySelector("#btn-quick-boss")?.addEventListener("click", () => {
        audio.unlockAndStartBgm();
        audio.play("click");
        this.openBoss();
      });
    }
    renderStationShell() {
      const isBoss = this.state.screen === "boss";
      const meta = STATIONS.find((s) => s.id === this.state.currentStationId);
      const title = isBoss ? "\u{1F6A8} Final Boss: Core Containment Override" : `${meta?.icon ?? "\u{1F52C}"} Station ${meta?.id}: ${meta?.title ?? ""}`;
      const solTag = isBoss ? "PS.2c \xB7 PS.3a/b/d \xB7 PS.5b" : meta?.solTag ?? "";
      this.uiRoot.innerHTML = `
      ${this.renderHudHtml()}
      <div class="station-overlay pointer-auto">
        <div class="station-modal">
          <div class="station-header" style="background:${isBoss ? "#FFE4E6" : meta?.accent ?? "#E0F2FE"}">
            <div class="station-header-title">
              <span>${title}</span>
              <span class="mm-pill">${solTag}</span>
            </div>
            <button type="button" class="mm-btn mm-btn-sm" id="btn-back-board">\u2190 Lab Board</button>
          </div>
          <div class="station-content" id="station-mount"></div>
        </div>
      </div>
      ${this.renderTabletHtml()}
    `;
      this.wireHudHandlers();
      this.wireTabletHandlers();
      document.getElementById("btn-back-board")?.addEventListener("click", () => {
        audio.play("click");
        this.returnToBoard();
      });
    }
    renderEndScreen(victory) {
      const sorted = [...this.state.teams].sort((a, b) => b.score - a.score);
      const timeUsed = Math.max(0, Math.round(this.state.totalTimeSec - this.state.timeRemainingSec));
      this.uiRoot.innerHTML = `
      <div class="title-backdrop pointer-auto">
        <div class="end-card">
          <img src="assets/sprites/lab_mascot.png" alt="Lab Bot" style="width:92px;height:auto" />
          <h1 class="end-title">${victory ? "\u{1F389} LAB RESTORED!" : "\u23F0 TIME EXPIRED!"}</h1>
          <p class="title-sub">
            ${victory ? `Outstanding teamwork! You stabilized the Core Reactor in <strong>${this.formatClock(
        timeUsed
      )}</strong> with <strong>${this.state.score}</strong> total points!` : `You restored ${this.state.completedStations.length}/6 stations and earned <strong>${this.state.score}</strong> points. Ready for another lab shift?`}
          </p>

          <div class="end-standings">
            ${sorted.map(
        (t, i) => `
              <div class="end-row">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="font-size:20px">${i === 0 ? "\u{1F3C6}" : `#${i + 1}`}</span>
                  <span class="team-dot" style="background:${t.color}"></span>
                  <span>${this.escapeHtml(t.name)}</span>
                </div>
                <span class="team-badge-score">${t.score} pts</span>
              </div>
            `
      ).join("")}
          </div>

          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="mm-btn mm-btn-primary" id="btn-play-again">\u{1F504} Play Again</button>
            <button type="button" class="mm-btn mm-btn-secondary" id="btn-back-setup">\u2699\uFE0F Team Setup</button>
          </div>
        </div>
      </div>
    `;
      document.getElementById("btn-play-again")?.addEventListener("click", () => {
        this.startMission();
      });
      document.getElementById("btn-back-setup")?.addEventListener("click", () => {
        audio.play("click");
        this.state.screen = "title";
        this.renderUI();
      });
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };
  document.fonts.ready.then(() => {
    new MatterMayhemGame();
  });
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9ib2FyZC50cyIsICIuLi9zcmMvY29uZmV0dGkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zdGF0aW9ucy9ib3NzX3JlYWN0b3IudHMiLCAiLi4vc3JjL3N0YXRpb25zL3N0YXRpb24xX3N0YXRlcy50cyIsICIuLi9zcmMvc3RhdGlvbnMvc3RhdGlvbjJfcGhhc2UudHMiLCAiLi4vc3JjL3N0YXRpb25zL3N0YXRpb24zX3Rvb2xzLnRzIiwgIi4uL3NyYy9zdGF0aW9ucy9zdGF0aW9uNF9kZW5zaXR5LnRzIiwgIi4uL3NyYy9zdGF0aW9ucy9zdGF0aW9uNV9oYXphcmQudHMiLCAiLi4vc3JjL3N0YXRpb25zL3N0YXRpb242X2tpbmV0aWMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgeyBIb3dsLCBIb3dsZXIgfSBmcm9tICdob3dsZXInO1xuXG5leHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnY29ycmVjdCdcbiAgfCAnY29uZmV0dGknXG4gIHwgJ3dyb25nJ1xuICB8ICdjbGljaydcbiAgfCAnbGV2ZWxDb21wbGV0ZSdcbiAgfCAndGljaydcbiAgfCAnYm9zc0FsYXJtJztcblxuY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeE5hbWUsIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpbml0aWFsaXplZCA9IGZhbHNlO1xuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5pdGlhbGl6ZWQpIHJldHVybjtcbiAgICB0aGlzLmluaXRpYWxpemVkID0gdHJ1ZTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9sYWJfdGhlbWUubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjI4LFxuICAgICAgaHRtbDU6IGZhbHNlLFxuICAgIH0pO1xuXG4gICAgY29uc3QgZmlsZXM6IFJlY29yZDxTZnhOYW1lLCB7IHBhdGg6IHN0cmluZzsgdm9sOiBudW1iZXIgfT4gPSB7XG4gICAgICBjb3JyZWN0OiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vY2hpbWVfY29ycmVjdC53YXYnLCB2b2w6IDAuNTUgfSxcbiAgICAgIGNvbmZldHRpOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vY29uZmV0dGlfcG9wLndhdicsIHZvbDogMC41MiB9LFxuICAgICAgd3Jvbmc6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby93cm9uZ19idXp6LndhdicsIHZvbDogMC40NSB9LFxuICAgICAgY2xpY2s6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLCB2b2w6IDAuMzUgfSxcbiAgICAgIGxldmVsQ29tcGxldGU6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9sZXZlbF9jb21wbGV0ZS53YXYnLCB2b2w6IDAuNiB9LFxuICAgICAgdGljazogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3RpbWVyX3RpY2sud2F2Jywgdm9sOiAwLjI4IH0sXG4gICAgICBib3NzQWxhcm06IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9ib3NzX2FsYXJtLndhdicsIHZvbDogMC40MiB9LFxuICAgIH07XG5cbiAgICAoT2JqZWN0LmtleXMoZmlsZXMpIGFzIFNmeE5hbWVbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtmaWxlc1trZXldLnBhdGhdLFxuICAgICAgICB2b2x1bWU6IGZpbGVzW2tleV0udm9sLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBpZiAoSG93bGVyLmN0eCAmJiBIb3dsZXIuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIEhvd2xlci5jdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzIGluIGhlYWRsZXNzIGJyb3dzZXJzXG4gICAgfVxuICB9XG5cbiAgcGxheShuYW1lOiBTZnhOYW1lKTogdm9pZCB7XG4gICAgdGhpcy5pbml0KCk7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zZnhbbmFtZV0/LnBsYXkoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZShtdXRlZCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW8gPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IHsgU3RhdGlvbk1ldGEgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRFQU1fUFJFU0VUUyA9IFtcbiAgeyBuYW1lOiAnUHJvdG9uIFBhY2snLCBjb2xvcjogJyNGRjVFN0UnLCBhY2NlbnQ6ICcjRkZFMEU3JyB9LFxuICB7IG5hbWU6ICdOZXV0cm9uIE5pbmphcycsIGNvbG9yOiAnIzAwQjhEOScsIGFjY2VudDogJyNEOEY4RkYnIH0sXG4gIHsgbmFtZTogJ1F1YXJrIFNxdWFkJywgY29sb3I6ICcjRkZCMDIwJywgYWNjZW50OiAnI0ZGRjNENicgfSxcbiAgeyBuYW1lOiAnQXRvbSBBY2VzJywgY29sb3I6ICcjMjJDNTVFJywgYWNjZW50OiAnI0RDRkNFNycgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTVEFUSU9OUzogU3RhdGlvbk1ldGFbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGtleTogJ3N0YXRlcycsXG4gICAgdGl0bGU6ICdTdGF0ZSBvZiBNYXR0ZXIgU2hvd2Rvd24nLFxuICAgIHNob3J0VGl0bGU6ICcxLiBTdGF0ZXMgb2YgTWF0dGVyJyxcbiAgICBzb2xUYWc6ICdQUy4yYyBcdTAwQjcgS2luZXRpYyBUaGVvcnknLFxuICAgIGNvbG9yOiAnIzAwQjREOCcsXG4gICAgYWNjZW50OiAnI0NBRjBGOCcsXG4gICAgaWNvbjogJ1x1MjY5Qlx1RkUwRicsXG4gICAgYng6IDAuMTgsXG4gICAgYnk6IDAuMjcsXG4gICAgY2x1ZVRpdGxlOiAnS2luZXRpYyBUaGVvcnkgJiBLZWx2aW4gTG9jaycsXG4gICAgY2x1ZVRleHQ6XG4gICAgICAnUGFydGljbGVzIGluIHNvbGlkcyB2aWJyYXRlIGluIHBsYWNlOyBsaXF1aWRzIHNsaWRlIHBhc3QgZWFjaCBvdGhlcjsgZ2FzZXMgem9vbSBmcmVlbHk7IHBsYXNtYSBpcyBzdXBlci1oZWF0ZWQgaW9uaXplZCBnYXMuIFRlbXBlcmF0dXJlIG1lYXN1cmVzIGF2ZXJhZ2Uga2luZXRpYyBlbmVyZ3ksIGFuZCBBYnNvbHV0ZSBaZXJvICgwIEsgPSAtMjczXHUwMEIwQykgaXMgd2hlcmUgcGFydGljbGUgbW90aW9uIHRoZW9yZXRpY2FsbHkgc3RvcHMuJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdEcmFnIGFuaW1hdGVkIHBhcnRpY2xlIGRpYWdyYW1zIGludG8gdGhlIHJpZ2h0IHN0YXRlcyBvZiBtYXR0ZXIsIHRoZW4gbWFzdGVyIEtpbmV0aWMgVGhlb3J5IGFuZCB0aGUgS2VsdmluIHNjYWxlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBrZXk6ICdwaGFzZScsXG4gICAgdGl0bGU6ICdQaGFzZSBDaGFuZ2UgRnJlbnp5JyxcbiAgICBzaG9ydFRpdGxlOiAnMi4gUGhhc2UgQ2hhbmdlcycsXG4gICAgc29sVGFnOiAnUFMuMmMgXHUwMEI3IFBTLjViJyxcbiAgICBjb2xvcjogJyNGRjZCNkInLFxuICAgIGFjY2VudDogJyNGRkUzRTMnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMjFcdUZFMEYnLFxuICAgIGJ4OiAwLjUsXG4gICAgYnk6IDAuMTksXG4gICAgY2x1ZVRpdGxlOiAnSGVhdGluZyBDdXJ2ZSBQbGF0ZWF1IFJ1bGUnLFxuICAgIGNsdWVUZXh0OlxuICAgICAgJ0R1cmluZyBhIFBoYXNlIENoYW5nZSAobWVsdGluZyBvciBib2lsaW5nKSwgdGVtcGVyYXR1cmUgc3RheXMgRkxBVCBvbiBhIGhlYXRpbmcgY3VydmUgYmVjYXVzZSBhZGRlZCBIZWF0IGJyZWFrcyBwYXJ0aWNsZSBhdHRyYWN0aW9ucyBpbnN0ZWFkIG9mIHNwZWVkaW5nIHBhcnRpY2xlcyB1cC4gTWVsdGluZywgdmFwb3JpemF0aW9uLCBhbmQgc3VibGltYXRpb24gYXJlIEVuZG90aGVybWljOyBmcmVlemluZywgY29uZGVuc2F0aW9uLCBhbmQgZGVwb3NpdGlvbiBhcmUgRXhvdGhlcm1pYy4nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0FuYWx5emUgYW4gaW50ZXJhY3RpdmUgaGVhdGluZyAmIGNvb2xpbmcgY3VydmUgYW5kIGlkZW50aWZ5IGVuZG90aGVybWljIHZzLiBleG90aGVybWljIHBoYXNlIGNoYW5nZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGtleTogJ3Rvb2xzJyxcbiAgICB0aXRsZTogJ1NjaWVuY2UgVG9vbCBDaGFsbGVuZ2UnLFxuICAgIHNob3J0VGl0bGU6ICczLiBTY2llbmNlIFRvb2xzJyxcbiAgICBzb2xUYWc6ICdQUy4zYSBcdTAwQjcgUFMuM2QnLFxuICAgIGNvbG9yOiAnIzhCNUNGNicsXG4gICAgYWNjZW50OiAnI0VERTlGRScsXG4gICAgaWNvbjogJ1x1RDgzRVx1RERFQScsXG4gICAgYng6IDAuODIsXG4gICAgYnk6IDAuMjcsXG4gICAgY2x1ZVRpdGxlOiAnUHJlY2lzaW9uICYgQ29uc2VydmF0aW9uIENoZWNrJyxcbiAgICBjbHVlVGV4dDpcbiAgICAgICdSZWFkIGdyYWR1YXRlZCBjeWxpbmRlcnMgYXQgZXllIGxldmVsIGZyb20gdGhlIGJvdHRvbSBvZiB0aGUgbWVuaXNjdXMgKG1MKS4gQ29udmVydCBDZWxzaXVzIHRvIEtlbHZpbiB1c2luZyBLID0gXHUwMEIwQyArIDI3My4gQnkgdGhlIExhdyBvZiBDb25zZXJ2YXRpb24gb2YgTWF0dGVyLCB0b3RhbCBtYXNzIG9uIGEgYmFsYW5jZSBzdGF5cyBpZGVudGljYWwgYmVmb3JlIGFuZCBhZnRlciBhIGNoYW5nZSBpbiBhIGNsb3NlZCBzeXN0ZW0uJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdSZWFkIGludGVyYWN0aXZlIGdyYWR1YXRlZCBjeWxpbmRlcnMsIHRoZXJtb21ldGVycywgYW5kIGJhbGFuY2VzLCBhbmQgbWF0Y2ggbGFiIGVxdWlwbWVudCB0byBpdHMgcHVycG9zZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAga2V5OiAnZGVuc2l0eScsXG4gICAgdGl0bGU6ICdEZW5zaXR5IERldGVjdGl2ZXMnLFxuICAgIHNob3J0VGl0bGU6ICc0LiBEZW5zaXR5IERldGVjdGl2ZXMnLFxuICAgIHNvbFRhZzogJ1BTLjNhIFx1MDBCNyBQUy4zYicsXG4gICAgY29sb3I6ICcjRjU5RTBCJyxcbiAgICBhY2NlbnQ6ICcjRkVGM0M3JyxcbiAgICBpY29uOiAnXHUyNjk2XHVGRTBGJyxcbiAgICBieDogMC44MixcbiAgICBieTogMC43MixcbiAgICBjbHVlVGl0bGU6ICdEZW5zaXR5ICYgU3Vic3RhbmNlIElEIEtleScsXG4gICAgY2x1ZVRleHQ6XG4gICAgICAnRGVuc2l0eSAoRCA9IG0gLyBWKSBpcyBhIGNoYXJhY3RlcmlzdGljIFBoeXNpY2FsIFByb3BlcnR5IHRoYXQgaWRlbnRpZmllcyBwdXJlIHN1YnN0YW5jZXMgcmVnYXJkbGVzcyBvZiBzYW1wbGUgc2l6ZS4gT2JqZWN0cyB3aXRoIEQgPCAxLjAgZy9jbVx1MDBCMyBmbG9hdCBpbiB3YXRlcjsgb2JqZWN0cyB3aXRoIEQgPiAxLjAgZy9jbVx1MDBCMyBzaW5rLicsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnQ2FsY3VsYXRlIEQgPSBtL1YsIHByZWRpY3QgZmxvYXQgb3Igc2luayBpbiB3YXRlciwgYW5kIGlkZW50aWZ5IHVua25vd24gcHVyZSBzdWJzdGFuY2VzIHVzaW5nIHByb3BlcnR5IHRhYmxlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAga2V5OiAnaGF6YXJkJyxcbiAgICB0aXRsZTogJ0hhemFyZCBDbGVhbnVwIERyaWxsJyxcbiAgICBzaG9ydFRpdGxlOiAnNS4gSGF6YXJkIENsZWFudXAnLFxuICAgIHNvbFRhZzogJ1BTLjNiIFx1MDBCNyBQUy4zZCcsXG4gICAgY29sb3I6ICcjMTBCOTgxJyxcbiAgICBhY2NlbnQ6ICcjRDFGQUU1JyxcbiAgICBpY29uOiAnXHVEODNFXHVEREU0JyxcbiAgICBieDogMC41LFxuICAgIGJ5OiAwLjgxLFxuICAgIGNsdWVUaXRsZTogJ1BoeXNpY2FsIHZzLiBDaGVtaWNhbCBFdmlkZW5jZScsXG4gICAgY2x1ZVRleHQ6XG4gICAgICAnQSBQaHlzaWNhbCBDaGFuZ2UgYWx0ZXJzIGFwcGVhcmFuY2Ugb3Igc3RhdGUgd2l0aG91dCBtYWtpbmcgYSBuZXcgc3Vic3RhbmNlLiBBIENoZW1pY2FsIENoYW5nZSBjcmVhdGVzIGEgbmV3IHN1YnN0YW5jZVx1MjAxNGxvb2sgZm9yIGJlZm9yZS9hZnRlciBkYXRhIHNob3dpbmcgZ2FzIGJ1YmJsZXMsIHVuZXhwZWN0ZWQgY29sb3IgY2hhbmdlLCBhIHByZWNpcGl0YXRlLCBvciB0ZW1wZXJhdHVyZSBzaGlmdC4nLFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ1JhcGlkbHkgY2xhc3NpZnkgcGh5c2ljYWwvY2hlbWljYWwgcHJvcGVydGllcyBhbmQgY2hhbmdlc1x1MjAxNGluY2x1ZGluZyBiZWZvcmUtYW5kLWFmdGVyIGxhYiBkYXRhXHUyMDE0YmVmb3JlIHRoZSBjbG9jayBydW5zIG91dCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAga2V5OiAna2luZXRpYycsXG4gICAgdGl0bGU6ICdLaW5ldGljIEVuZXJneSBCYXR0bGUnLFxuICAgIHNob3J0VGl0bGU6ICc2LiBLaW5ldGljIEVuZXJneScsXG4gICAgc29sVGFnOiAnUFMuMmMgXHUwMEI3IFBTLjViJyxcbiAgICBjb2xvcjogJyNFQzQ4OTknLFxuICAgIGFjY2VudDogJyNGQ0U3RjMnLFxuICAgIGljb246ICdcdTI2QTEnLFxuICAgIGJ4OiAwLjE4LFxuICAgIGJ5OiAwLjcyLFxuICAgIGNsdWVUaXRsZTogJ1RoZXJtYWwgRW5lcmd5IFRyYW5zZmVyIFJ1bGUnLFxuICAgIGNsdWVUZXh0OlxuICAgICAgJ0hlYXQgYWx3YXlzIGZsb3dzIGZyb20gd2FybWVyIHRvIGNvb2xlciBtYXR0ZXIuIEFkZGluZyB0aGVybWFsIGVuZXJneSAoRW5kb3RoZXJtaWMpIGluY3JlYXNlcyBwYXJ0aWNsZSBzcGVlZCBvciB0cmlnZ2VycyBtZWx0aW5nL3ZhcG9yaXphdGlvbjsgcmVtb3ZpbmcgdGhlcm1hbCBlbmVyZ3kgKEV4b3RoZXJtaWMpIHNsb3dzIHBhcnRpY2xlcyBvciB0cmlnZ2VycyBjb25kZW5zYXRpb24vZnJlZXppbmcuJyxcbiAgICBkZXNjcmlwdGlvbjpcbiAgICAgICdDb25uZWN0IHBhcnRpY2xlIHNwZWVkLCB0ZW1wZXJhdHVyZSwgYW5kIGhlYXQgdHJhbnNmZXIgdG8gZGVjaWRlIHdoZW4gZW5lcmd5IGlzIGFkZGVkIG9yIHJlbW92ZWQuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVm9jYWJJdGVtIHtcbiAgdGVybTogc3RyaW5nO1xuICB0YWc6IHN0cmluZztcbiAgZGVmaW5pdGlvbjogc3RyaW5nO1xuICBleGFtcGxlOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBWT0NBQlVMQVJZX1RFUk1TOiBWb2NhYkl0ZW1bXSA9IFtcbiAge1xuICAgIHRlcm06ICdQcm9wZXJ0eScsXG4gICAgdGFnOiAnUFMuM2EnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBjaGFyYWN0ZXJpc3RpYyB1c2VkIHRvIGRlc2NyaWJlIG9yIGlkZW50aWZ5IG1hdHRlci4gUGh5c2ljYWwgcHJvcGVydGllcyAoZGVuc2l0eSwgY29sb3IsIG1lbHRpbmcgcG9pbnQpIGNhbiBiZSBvYnNlcnZlZCB3aXRob3V0IGNoYW5naW5nIGlkZW50aXR5OyBjaGVtaWNhbCBwcm9wZXJ0aWVzIChmbGFtbWFiaWxpdHksIHJlYWN0aXZpdHkpIGRlc2NyaWJlIGhvdyBtYXR0ZXIgZm9ybXMgbmV3IHN1YnN0YW5jZXMuJyxcbiAgICBleGFtcGxlOiAnQ29wcGVyIGhhcyBhIGRlbnNpdHkgb2YgOC45NiBnL2NtXHUwMEIzIGFuZCBjb25kdWN0cyBlbGVjdHJpY2l0eSB3ZWxsLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnUGh5c2ljYWwgQ2hhbmdlJyxcbiAgICB0YWc6ICdQUy4zYicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIGNoYW5nZSBpbiBzaXplLCBzaGFwZSwgb3Igc3RhdGUgb2YgbWF0dGVyIHRoYXQgZG9lcyBOT1QgcHJvZHVjZSBhIG5ldyBjaGVtaWNhbCBzdWJzdGFuY2UuJyxcbiAgICBleGFtcGxlOiAnTWVsdGluZyBpY2UsIGRpc3NvbHZpbmcgc3VnYXIgaW4gd2F0ZXIsIG9yIGN1dHRpbmcgYWx1bWludW0gZm9pbC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0NoZW1pY2FsIENoYW5nZScsXG4gICAgdGFnOiAnUFMuM2InLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBjaGFuZ2UgaW4gd2hpY2ggb25lIG9yIG1vcmUgc3Vic3RhbmNlcyByZWFjdCB0byBmb3JtIGJyYW5kLW5ldyBzdWJzdGFuY2VzIHdpdGggZGlmZmVyZW50IHByb3BlcnRpZXMuJyxcbiAgICBleGFtcGxlOiAnSXJvbiBydXN0aW5nLCB2aW5lZ2FyICsgYmFraW5nIHNvZGEgYnViYmxpbmcgQ09cdTIwODIgZ2FzLCBvciBidXJuaW5nIHdvb2QuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdQaGFzZSBDaGFuZ2UnLFxuICAgIHRhZzogJ1BTLjJjJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgcmV2ZXJzaWJsZSBwaHlzaWNhbCBjaGFuZ2UgZnJvbSBvbmUgc3RhdGUgb2YgbWF0dGVyIHRvIGFub3RoZXIgd2hlbiB0aGVybWFsIGVuZXJneSBpcyBhZGRlZCBvciByZW1vdmVkLicsXG4gICAgZXhhbXBsZTogJ01lbHRpbmcsIGZyZWV6aW5nLCB2YXBvcml6YXRpb24sIGNvbmRlbnNhdGlvbiwgc3VibGltYXRpb24sIGFuZCBkZXBvc2l0aW9uLicsXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnKEtpbmV0aWMpIFRoZW9yeScsXG4gICAgdGFnOiAnUFMuMmMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnVGhlIHNjaWVudGlmaWMgdGhlb3J5IHN0YXRpbmcgdGhhdCBhbGwgbWF0dGVyIGlzIG1hZGUgb2YgdGlueSBwYXJ0aWNsZXMgaW4gY29uc3RhbnQgbW90aW9uOyBoaWdoZXIgZW5lcmd5IG1lYW5zIGZhc3RlciBtb3Rpb24gYW5kIGdyZWF0ZXIgc3BhY2luZy4nLFxuICAgIGV4YW1wbGU6ICdHYXMgcGFydGljbGVzIG1vdmUgbXVjaCBmYXN0ZXIgYW5kIGZhcnRoZXIgYXBhcnQgdGhhbiBzb2xpZCBwYXJ0aWNsZXMuJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdUZW1wZXJhdHVyZScsXG4gICAgdGFnOiAnUFMuMmMnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnQSBtZWFzdXJlIG9mIHRoZSBhdmVyYWdlIGtpbmV0aWMgZW5lcmd5IG9mIHRoZSBwYXJ0aWNsZXMgaW4gYSBzdWJzdGFuY2UgKG1lYXN1cmVkIGluIFx1MDBCMEMgb3IgS2VsdmluKS4nLFxuICAgIGV4YW1wbGU6ICdXYXRlciBmcmVlemVzIGF0IDBcdTAwQjBDICgyNzMgSykgYW5kIGJvaWxzIGF0IDEwMFx1MDBCMEMgKDM3MyBLKS4gQWJzb2x1dGUgemVybyBpcyAwIEsgKC0yNzNcdTAwQjBDKS4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0hlYXQnLFxuICAgIHRhZzogJ1BTLjViJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ1RoZSB0cmFuc2ZlciBvZiB0aGVybWFsIGVuZXJneSBmcm9tIGEgd2FybWVyIG9iamVjdCBvciBzdWJzdGFuY2UgdG8gYSBjb29sZXIgb25lLicsXG4gICAgZXhhbXBsZTogJ0hlYXQgZmxvd3MgZnJvbSB3YXJtIGhhbmRzIGludG8gYW4gaWNlIGN1YmUsIGNhdXNpbmcgaXQgdG8gbWVsdC4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0VuZG90aGVybWljJyxcbiAgICB0YWc6ICdQUy41YicsXG4gICAgZGVmaW5pdGlvbjpcbiAgICAgICdBIHByb2Nlc3Mgb3IgcGhhc2UgY2hhbmdlIHRoYXQgQUJTT1JCUyB0aGVybWFsIGVuZXJneSAoaGVhdCkgZnJvbSBpdHMgc3Vycm91bmRpbmdzLCBvZnRlbiBtYWtpbmcgdGhlIHN1cnJvdW5kaW5ncyBmZWVsIGNvbGRlci4nLFxuICAgIGV4YW1wbGU6ICdNZWx0aW5nIGljZSwgYm9pbGluZyB3YXRlciwgc3VibGltYXRpb24gb2YgZHJ5IGljZSwgYW5kIGluc3RhbnQgY29sZCBwYWNrcy4nLFxuICB9LFxuICB7XG4gICAgdGVybTogJ0V4b3RoZXJtaWMnLFxuICAgIHRhZzogJ1BTLjViJyxcbiAgICBkZWZpbml0aW9uOlxuICAgICAgJ0EgcHJvY2VzcyBvciBwaGFzZSBjaGFuZ2UgdGhhdCBSRUxFQVNFUyB0aGVybWFsIGVuZXJneSAoaGVhdCkgdG8gaXRzIHN1cnJvdW5kaW5ncywgbWFraW5nIHRoZSBzdXJyb3VuZGluZ3MgZmVlbCB3YXJtZXIuJyxcbiAgICBleGFtcGxlOiAnRnJlZXppbmcgd2F0ZXIsIGNvbmRlbnNhdGlvbiBvbiBhIGNvbGQgZ2xhc3MsIGhhbmQgd2FybWVycywgYW5kIGNvbWJ1c3Rpb24uJyxcbiAgfSxcbiAge1xuICAgIHRlcm06ICdMYXcgb2YgQ29uc2VydmF0aW9uIG9mIE1hdHRlcicsXG4gICAgdGFnOiAnUFMuM2QnLFxuICAgIGRlZmluaXRpb246XG4gICAgICAnTWF0dGVyIGNhbm5vdCBiZSBjcmVhdGVkIG9yIGRlc3Ryb3llZCBpbiBhIHBoeXNpY2FsIG9yIGNoZW1pY2FsIGNoYW5nZVx1MjAxNHRoZSB0b3RhbCBtYXNzIG9mIGEgY2xvc2VkIHN5c3RlbSBzdGF5cyBleGFjdGx5IHRoZSBzYW1lLicsXG4gICAgZXhhbXBsZTogJ01peGluZyA1MCBnIG9mIHZpbmVnYXIgYW5kIDEwIGcgb2YgYmFraW5nIHNvZGEgaW5zaWRlIGEgc2VhbGVkIGJhZyBzdGlsbCB3ZWlnaHMgNjAgZyBhZnRlciBmaXp6aW5nLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgaW50ZXJmYWNlIFN1YnN0YW5jZUVudHJ5IHtcbiAgbmFtZTogc3RyaW5nO1xuICBkZW5zaXR5OiBudW1iZXI7IC8vIGcvY21eM1xuICBjb2xvcjogc3RyaW5nO1xuICBtZWx0aW5nUG9pbnRDOiBudW1iZXI7XG4gIGJvaWxpbmdQb2ludEM6IG51bWJlcjtcbiAgcHJvcGVydHlVc2U6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFNVQlNUQU5DRV9UQUJMRTogU3Vic3RhbmNlRW50cnlbXSA9IFtcbiAge1xuICAgIG5hbWU6ICdPYWsgV29vZCcsXG4gICAgZGVuc2l0eTogMC43NSxcbiAgICBjb2xvcjogJ1RhbiAvIEJyb3duJyxcbiAgICBtZWx0aW5nUG9pbnRDOiAzMDAsXG4gICAgYm9pbGluZ1BvaW50QzogNTAwLFxuICAgIHByb3BlcnR5VXNlOiAnTG93IGRlbnNpdHkgKGZsb2F0cyBpbiB3YXRlcik7IHN0cm9uZyBzdHJ1Y3R1cmFsIHRpbWJlcicsXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnSWNlIChTb2xpZCBXYXRlciknLFxuICAgIGRlbnNpdHk6IDAuOTIsXG4gICAgY29sb3I6ICdDbGVhciAvIFdoaXRlJyxcbiAgICBtZWx0aW5nUG9pbnRDOiAwLFxuICAgIGJvaWxpbmdQb2ludEM6IDEwMCxcbiAgICBwcm9wZXJ0eVVzZTogJ0xlc3MgZGVuc2UgdGhhbiBsaXF1aWQgd2F0ZXIsIHNvIGl0IGZsb2F0cyBhbmQgaW5zdWxhdGVzIGxha2VzJyxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdMaXF1aWQgV2F0ZXInLFxuICAgIGRlbnNpdHk6IDEuMCxcbiAgICBjb2xvcjogJ0NvbG9ybGVzcycsXG4gICAgbWVsdGluZ1BvaW50QzogMCxcbiAgICBib2lsaW5nUG9pbnRDOiAxMDAsXG4gICAgcHJvcGVydHlVc2U6ICdSZWZlcmVuY2Ugc3RhbmRhcmQgKDEuMCBnL2NtXHUwMEIzKTsgdW5pdmVyc2FsIGxhYiBzb2x2ZW50JyxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdBbHVtaW51bScsXG4gICAgZGVuc2l0eTogMi43LFxuICAgIGNvbG9yOiAnU2lsdmVyeS1ncmF5JyxcbiAgICBtZWx0aW5nUG9pbnRDOiA2NjAsXG4gICAgYm9pbGluZ1BvaW50QzogMjQ3MCxcbiAgICBwcm9wZXJ0eVVzZTogJ0xvdy1kZW5zaXR5IG1ldGFsLCBtYWxsZWFibGUgJiBsaWdodHdlaWdodCBmb3IgYWlyY3JhZnQnLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ1F1YXJ0eicsXG4gICAgZGVuc2l0eTogMi42NSxcbiAgICBjb2xvcjogJ0NsZWFyIC8gTWlsa3knLFxuICAgIG1lbHRpbmdQb2ludEM6IDE2NTAsXG4gICAgYm9pbGluZ1BvaW50QzogMjIzMCxcbiAgICBwcm9wZXJ0eVVzZTogJ0hhcmQgY3J5c3RhbGxpbmUgbWluZXJhbCB1c2VkIGluIHdhdGNoZXMgJiBsYWIgZ2xhc3N3YXJlJyxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdJcm9uJyxcbiAgICBkZW5zaXR5OiA3Ljg3LFxuICAgIGNvbG9yOiAnRGFyayBncmF5JyxcbiAgICBtZWx0aW5nUG9pbnRDOiAxNTM4LFxuICAgIGJvaWxpbmdQb2ludEM6IDI4NjIsXG4gICAgcHJvcGVydHlVc2U6ICdNYWduZXRpYyAmIHN0cm9uZyBtZXRhbDsgcnVzdHMgd2hlbiBleHBvc2VkIHRvIG94eWdlbiAmIHdhdGVyJyxcbiAgfSxcbiAge1xuICAgIG5hbWU6ICdDb3BwZXInLFxuICAgIGRlbnNpdHk6IDguOTYsXG4gICAgY29sb3I6ICdSZWRkaXNoLW9yYW5nZScsXG4gICAgbWVsdGluZ1BvaW50QzogMTA4NSxcbiAgICBib2lsaW5nUG9pbnRDOiAyNTYyLFxuICAgIHByb3BlcnR5VXNlOiAnRXhjZWxsZW50IGVsZWN0cmljYWwgJiB0aGVybWFsIGNvbmR1Y3RvciBmb3IgbGFiIHdpcmluZycsXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnR29sZCcsXG4gICAgZGVuc2l0eTogMTkuMyxcbiAgICBjb2xvcjogJ0JyaWdodCB5ZWxsb3cnLFxuICAgIG1lbHRpbmdQb2ludEM6IDEwNjQsXG4gICAgYm9pbGluZ1BvaW50QzogMjk3MCxcbiAgICBwcm9wZXJ0eVVzZTogJ1ZlcnkgaGlnaCBkZW5zaXR5LCBub24tcmVhY3RpdmUgJiBkdWN0aWxlIGZvciBwcmVjaXNpb24gY29udGFjdHMnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEZPUk1VTEFTID0gW1xuICB7IG5hbWU6ICdEZW5zaXR5JywgZXhwcjogJ0QgPSBtIC8gVicsIG5vdGU6ICdVbml0czogZy9jbVx1MDBCMyBvciBnL21MJyB9LFxuICB7IG5hbWU6ICdNYXNzIGZyb20gRGVuc2l0eScsIGV4cHI6ICdtID0gRCBcdTAwRDcgVicsIG5vdGU6ICdNdWx0aXBseSBkZW5zaXR5IGJ5IHZvbHVtZScgfSxcbiAgeyBuYW1lOiAnVm9sdW1lIGZyb20gRGVuc2l0eScsIGV4cHI6ICdWID0gbSAvIEQnLCBub3RlOiAnRGl2aWRlIG1hc3MgYnkgZGVuc2l0eScgfSxcbiAgeyBuYW1lOiAnQ2Vsc2l1cyB0byBLZWx2aW4nLCBleHByOiAnSyA9IFx1MDBCMEMgKyAyNzMnLCBub3RlOiAnQWJzb2x1dGUgWmVybyA9IDAgSyAoLTI3M1x1MDBCMEMpJyB9LFxuICB7IG5hbWU6ICdGbG9hdCAvIFNpbmsgaW4gV2F0ZXInLCBleHByOiAnRCA8IDEuMCBcdTIxOTIgRmxvYXQnLCBub3RlOiAnRCA+IDEuMCBnL2NtXHUwMEIzIFx1MjE5MiBTaW5rJyB9LFxuICB7IG5hbWU6ICdDb25zZXJ2YXRpb24gb2YgTWF0dGVyJywgZXhwcjogJ01hc3NfYmVmb3JlID0gTWFzc19hZnRlcicsIG5vdGU6ICdBbHdheXMgZXF1YWwgaW4gYSBjbG9zZWQgc3lzdGVtJyB9LFxuXTtcbiIsICJpbXBvcnQgeyBTVEFUSU9OUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEJvYXJkSGl0UmVzdWx0IHtcbiAgdHlwZTogJ3N0YXRpb24nIHwgJ2Jvc3MnO1xuICBzdGF0aW9uSWQ/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJCb2FyZFJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFjdG9ySW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGJnUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZWFjdG9yUmVhZHkgPSBmYWxzZTtcblxuICBwcml2YXRlIGhvdmVyZWRUYXJnZXQ6IEJvYXJkSGl0UmVzdWx0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYm9hcmRSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAxMjgwLCBoOiA3MjAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgbGFiIGJvYXJkJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnUmVhZHkgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5iZ0ltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL2xhYl9ib2FyZC5wbmcnO1xuXG4gICAgdGhpcy5yZWFjdG9ySW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5yZWFjdG9ySW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMucmVhY3RvclJlYWR5ID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMucmVhY3RvckltZy5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvcmVhY3Rvcl9jb3JlLnBuZyc7XG5cbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiBkcHIpKTtcbiAgICB0aGlzLmN0eC5zZXRUcmFuc2Zvcm0oZHByLCAwLCAwLCBkcHIsIDAsIDApO1xuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHRvcCBIVUQgYmFyICg4NHB4KSBhbmQgYm90dG9tIHN0YXR1cyBiYXIgKDUycHgpXG4gICAgY29uc3QgdG9wU2FmZSA9IHRoaXMud2lkdGggPCA3MDAgPyAxMDQgOiA4NDtcbiAgICBjb25zdCBib3R0b21TYWZlID0gNTQ7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSB0aGlzLndpZHRoIDwgNzAwID8gMTQgOiAyODtcbiAgICB0aGlzLmJvYXJkUmVjdCA9IHtcbiAgICAgIHg6IHNpZGVTYWZlLFxuICAgICAgeTogdG9wU2FmZSxcbiAgICAgIHc6IE1hdGgubWF4KDI4MCwgdGhpcy53aWR0aCAtIHNpZGVTYWZlICogMiksXG4gICAgICBoOiBNYXRoLm1heCgyNDAsIHRoaXMuaGVpZ2h0IC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpLFxuICAgIH07XG4gIH1cblxuICBnZXRTdGF0aW9uQ29vcmRzKGJ4OiBudW1iZXIsIGJ5OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkUmVjdC54ICsgYnggKiB0aGlzLmJvYXJkUmVjdC53LFxuICAgICAgeTogdGhpcy5ib2FyZFJlY3QueSArIGJ5ICogdGhpcy5ib2FyZFJlY3QuaCxcbiAgICB9O1xuICB9XG5cbiAgZ2V0UmVhY3RvckNvb3JkcygpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkUmVjdC54ICsgMC41ICogdGhpcy5ib2FyZFJlY3QudyxcbiAgICAgIHk6IHRoaXMuYm9hcmRSZWN0LnkgKyAwLjUgKiB0aGlzLmJvYXJkUmVjdC5oLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldE5vZGVSYWRpdXMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMzAsIE1hdGgubWluKDQ4LCBNYXRoLm1pbih0aGlzLmJvYXJkUmVjdC53LCB0aGlzLmJvYXJkUmVjdC5oKSAqIDAuMDg4KSk7XG4gIH1cblxuICBoaXRUZXN0KGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogQm9hcmRIaXRSZXN1bHQgfCBudWxsIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gICAgY29uc3QgeSA9IGNsaWVudFkgLSByZWN0LnRvcDtcbiAgICBjb25zdCByID0gdGhpcy5nZXROb2RlUmFkaXVzKCkgKiAxLjE4O1xuXG4gICAgZm9yIChjb25zdCBzIG9mIFNUQVRJT05TKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFN0YXRpb25Db29yZHMocy5ieCwgcy5ieSk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4IC0gcG9zLngsIHkgLSBwb3MueSk7XG4gICAgICBpZiAoZGlzdCA8PSByKSB7XG4gICAgICAgIHJldHVybiB7IHR5cGU6ICdzdGF0aW9uJywgc3RhdGlvbklkOiBzLmlkIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgY29yZSA9IHRoaXMuZ2V0UmVhY3RvckNvb3JkcygpO1xuICAgIGNvbnN0IGNvcmVSID0gdGhpcy5nZXROb2RlUmFkaXVzKCkgKiAxLjQyO1xuICAgIGlmIChNYXRoLmh5cG90KHggLSBjb3JlLngsIHkgLSBjb3JlLnkpIDw9IGNvcmVSKSB7XG4gICAgICByZXR1cm4geyB0eXBlOiAnYm9zcycgfTtcbiAgICB9XG5cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHNldEhvdmVyKHRhcmdldDogQm9hcmRIaXRSZXN1bHQgfCBudWxsKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkVGFyZ2V0ID0gdGFyZ2V0O1xuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gIH1cblxuICByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGltYWdlIChjb3ZlcilcbiAgICBpZiAodGhpcy5iZ1JlYWR5KSB7XG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCAvIE1hdGgubWF4KDEsIHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdGhpcy53aWR0aCAvIE1hdGgubWF4KDEsIHRoaXMuaGVpZ2h0KTtcbiAgICAgIGxldCBkdyA9IHRoaXMud2lkdGg7XG4gICAgICBsZXQgZGggPSB0aGlzLmhlaWdodDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdBc3BlY3QgPiBpbWdBc3BlY3QpIHtcbiAgICAgICAgZHcgPSB0aGlzLndpZHRoO1xuICAgICAgICBkaCA9IHRoaXMud2lkdGggLyBpbWdBc3BlY3Q7XG4gICAgICAgIGR5ID0gKHRoaXMuaGVpZ2h0IC0gZGgpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZGggPSB0aGlzLmhlaWdodDtcbiAgICAgICAgZHcgPSB0aGlzLmhlaWdodCAqIGltZ0FzcGVjdDtcbiAgICAgICAgZHggPSAodGhpcy53aWR0aCAtIGR3KSAqIDAuNTtcbiAgICAgIH1cbiAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5iZ0ltZywgZHgsIGR5LCBkdywgZGgpO1xuICAgICAgLy8gU29mdCBsaWdodCB2ZWlsIHNvIHN0YXRpb25zIGFuZCBjb25kdWl0cyBwb3AgY2xlYW5seVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI0NCwgMjUzLCAyNTAsIDAuMjQpJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0U2RkFGNCc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgIH1cblxuICAgIC8vIE9ubHkgZHJhdyBpbnRlcmFjdGl2ZSBib2FyZCBub2RlcyBjbGVhbmx5IHdoZW4gb24gYm9hcmQgb3IgZGltbWVkIGJlaGluZCB0aXRsZS9zdGF0aW9uc1xuICAgIGNvbnN0IGlzQm9hcmQgPSBzdGF0ZS5zY3JlZW4gPT09ICdib2FyZCc7XG4gICAgY29uc3QgaXNUaXRsZSA9IHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJztcblxuICAgIGlmIChpc0JvYXJkIHx8IGlzVGl0bGUpIHtcbiAgICAgIHRoaXMuZHJhd0NvbmR1aXRzKHN0YXRlKTtcbiAgICAgIHRoaXMuZHJhd1JlYWN0b3JDb3JlKHN0YXRlKTtcbiAgICAgIHRoaXMuZHJhd1N0YXRpb25zKHN0YXRlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25kdWl0cyhzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBjb3JlID0gdGhpcy5nZXRSZWFjdG9yQ29vcmRzKCk7XG4gICAgY29uc3QgcHRzID0gU1RBVElPTlMubWFwKChzKSA9PiB0aGlzLmdldFN0YXRpb25Db29yZHMocy5ieCwgcy5ieSkpO1xuXG4gICAgLy8gT3V0ZXIgY2lyY3VpdCBsb29wIGNvbm5lY3Rpbmcgc3RhdGlvbnMgMS0+Mi0+My0+NC0+NS0+NlxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBwdHNbaV07XG4gICAgICBjb25zdCBiID0gcHRzW2kgKyAxXTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmluY2x1ZGVzKFNUQVRJT05TW2ldLmlkKTtcblxuICAgICAgLy8gRGFyayBvdXRsaW5lIHBpcGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIHBpcGUgZmlsbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhhLngsIGEueSk7XG4gICAgICBjdHgubGluZVRvKGIueCwgYi55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbXBsZXRlZCA/ICcjMjJDNTVFJyA6ICcjOTRFMkQ1JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA4O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBBbmltYXRlZCBlbmVyZ3kgcHVsc2VzIGFsb25nIHBpcGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgY3R4LmxpbmVUbyhiLngsIGIueSk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzEyLCAxOF0pO1xuICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXRoaXMuZWxhcHNlZCAqIChjb21wbGV0ZWQgPyA1NSA6IDIyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbXBsZXRlZCA/ICcjRENGQ0U3JyA6ICcjRkZGRkZGJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIH1cblxuICAgIC8vIFBvd2VyIGxpbmVzIGZyb20gZWFjaCBzdGF0aW9uIHRvIHRoZSBjZW50cmFsIHJlYWN0b3IgY29yZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gcHRzW2ldO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gc3RhdGUuY29tcGxldGVkU3RhdGlvbnMuaW5jbHVkZXMoU1RBVElPTlNbaV0uaWQpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwLngsIHAueSk7XG4gICAgICBjdHgubGluZVRvKGNvcmUueCwgY29yZS55KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbXBsZXRlZCA/ICdyZ2JhKDM0LCAxOTcsIDk0LCAwLjcyKScgOiAncmdiYSgyNywgMzcsIDc1LCAwLjIyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gY29tcGxldGVkID8gNiA6IDQ7XG4gICAgICBjdHguc2V0TGluZURhc2goY29tcGxldGVkID8gW10gOiBbOCwgOF0pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgaWYgKGNvbXBsZXRlZCkge1xuICAgICAgICAvLyBUcmF2ZWxpbmcgZW5lcmd5IG9yYiB0b3dhcmQgY29yZVxuICAgICAgICBjb25zdCB0ID0gKHRoaXMuZWxhcHNlZCAqIDAuNjUgKyBpICogMC4xNikgJSAxO1xuICAgICAgICBjb25zdCBveCA9IHAueCArIChjb3JlLnggLSBwLngpICogdDtcbiAgICAgICAgY29uc3Qgb3kgPSBwLnkgKyAoY29yZS55IC0gcC55KSAqIHQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhveCwgb3ksIDUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNGQUNDMTUnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZWFjdG9yQ29yZShzdGF0ZTogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBjb3JlID0gdGhpcy5nZXRSZWFjdG9yQ29vcmRzKCk7XG4gICAgY29uc3QgYWxsRG9uZSA9IHN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmxlbmd0aCA+PSBTVEFUSU9OUy5sZW5ndGg7XG4gICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkVGFyZ2V0Py50eXBlID09PSAnYm9zcyc7XG4gICAgY29uc3QgYmFzZVIgPSB0aGlzLmdldE5vZGVSYWRpdXMoKSAqIDEuMzg7XG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogKGFsbERvbmUgPyA0LjUgOiAyLjIpKSAqIChhbGxEb25lID8gMC4wNiA6IDAuMDI1KTtcbiAgICBjb25zdCByID0gYmFzZVIgKiAoaXNIb3ZlcmVkID8gMS4wNyA6IDEpICogcHVsc2U7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIE91dGVyIGhhbG9cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjb3JlLngsIGNvcmUueSwgciAqIDEuMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gc3RhdGUuYm9zc0NvbXBsZXRlZFxuICAgICAgPyAncmdiYSgzNCwgMTk3LCA5NCwgMC4yOCknXG4gICAgICA6IGFsbERvbmVcbiAgICAgID8gJ3JnYmEoMjU1LCA5NCwgMTI2LCAwLjI4KSdcbiAgICAgIDogJ3JnYmEoMjcsIDM3LCA3NSwgMC4xNiknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBSb3RhdGluZyBzcHJpdGVcbiAgICBpZiAodGhpcy5yZWFjdG9yUmVhZHkpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGNvcmUueCwgY29yZS55KTtcbiAgICAgIGN0eC5yb3RhdGUodGhpcy5lbGFwc2VkICogKGFsbERvbmUgPyAwLjU1IDogMC4xNSkpO1xuICAgICAgY29uc3QgZHJhd1NpemUgPSByICogMi41O1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnJlYWN0b3JJbWcsIC1kcmF3U2l6ZSAqIDAuNSwgLWRyYXdTaXplICogMC41LCBkcmF3U2l6ZSwgZHJhd1NpemUpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjb3JlLngsIGNvcmUueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGFsbERvbmUgPyAnI0ZGNUU3RScgOiAnIzY0NzQ4Qic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQjI1NEInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gTGFiZWwgcGlsbCBiZWxvdyByZWFjdG9yXG4gICAgY29uc3QgbGFiZWwgPSBzdGF0ZS5ib3NzQ29tcGxldGVkXG4gICAgICA/ICdDT1JFIFNUQUJJTElaRUQgXHUyNzEzJ1xuICAgICAgOiBhbGxEb25lXG4gICAgICA/ICdGSU5BTCBCT1NTOiBPVkVSUklERSEnXG4gICAgICA6IGBDT1JFIExPQ0tFRCAoJHtzdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5sZW5ndGh9LzYpYDtcbiAgICB0aGlzLmRyYXdQaWxsTGFiZWwoXG4gICAgICBjb3JlLngsXG4gICAgICBjb3JlLnkgKyBiYXNlUiAqIDEuMTgsXG4gICAgICBsYWJlbCxcbiAgICAgIHN0YXRlLmJvc3NDb21wbGV0ZWQgPyAnIzE2QTM0QScgOiBhbGxEb25lID8gJyNFMTFENDgnIDogJyMxQjI1NEInLFxuICAgICAgJyNGRkZGRkYnXG4gICAgKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGlvbnMoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgciA9IHRoaXMuZ2V0Tm9kZVJhZGl1cygpO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIFNUQVRJT05TKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFN0YXRpb25Db29yZHMocy5ieCwgcy5ieSk7XG4gICAgICBjb25zdCBjb21wbGV0ZWQgPSBzdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5pbmNsdWRlcyhzLmlkKTtcbiAgICAgIGNvbnN0IGhvdmVyZWQgPVxuICAgICAgICB0aGlzLmhvdmVyZWRUYXJnZXQ/LnR5cGUgPT09ICdzdGF0aW9uJyAmJiB0aGlzLmhvdmVyZWRUYXJnZXQuc3RhdGlvbklkID09PSBzLmlkO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi40ICsgcy5pZCAqIDEuMSkgKiAzO1xuICAgICAgY29uc3Qgc2NhbGUgPSBob3ZlcmVkID8gMS4wOSA6IDE7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHBvcy54LCBwb3MueSArIGJvYik7XG4gICAgICBjdHguc2NhbGUoc2NhbGUsIHNjYWxlKTtcblxuICAgICAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCA2LCByICogMS4wMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI3LCAzNywgNzUsIDAuMjIpJztcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFB1bHNpbmcgcmluZyBpZiBub3QgeWV0IGNvbXBsZXRlZFxuICAgICAgaWYgKCFjb21wbGV0ZWQpIHtcbiAgICAgICAgY29uc3QgcmluZ1B1bHNlID0gciAqICgxLjA4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4yICsgcy5pZCkgKiAwLjA4KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHJpbmdQdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC41NTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWluIHN0YXRpb24gZGlzY1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gY29tcGxldGVkID8gJyNEQ0ZDRTcnIDogcy5hY2NlbnQ7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIElubmVyIGNvbG9yZWQgcmluZ1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByICogMC44MiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbXBsZXRlZCA/ICcjMjJDNTVFJyA6IHMuY29sb3I7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBJY29uXG4gICAgICBjdHguZm9udCA9IGAke01hdGgucm91bmQociAqIDAuODIpfXB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHMuaWNvbiwgMCwgMik7XG5cbiAgICAgIC8vIE51bWJlciBiYWRnZSB0b3AtbGVmdFxuICAgICAgY29uc3QgYmFkZ2VSID0gTWF0aC5tYXgoMTMsIHIgKiAwLjM0KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoLXIgKiAwLjcyLCAtciAqIDAuNzIsIGJhZGdlUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbXBsZXRlZCA/ICcjMTZBMzRBJyA6ICcjMUIyNTRCJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgucm91bmQoYmFkZ2VSICogMS4xNSl9cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgICBjdHguZmlsbFRleHQoY29tcGxldGVkID8gJ1x1MjcxMycgOiBTdHJpbmcocy5pZCksIC1yICogMC43MiwgLXIgKiAwLjcyICsgMSk7XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIFN0YXRpb24gbmFtZSBwaWxsIGJlbG93IG5vZGVcbiAgICAgIHRoaXMuZHJhd1BpbGxMYWJlbChcbiAgICAgICAgcG9zLngsXG4gICAgICAgIHBvcy55ICsgciArIDE4LFxuICAgICAgICBzLnNob3J0VGl0bGUsXG4gICAgICAgIGNvbXBsZXRlZCA/ICcjMTU4MDNEJyA6ICcjMUIyNTRCJyxcbiAgICAgICAgJyNGRkZGRkYnXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIERyYXcgdGVhbSBwYXducyBvcmJpdGluZyB0aGUgbmV4dCB1bmNvbXBsZXRlZCBzdGF0aW9uIChvciBjb3JlIGlmIGFsbCBkb25lKVxuICAgIGNvbnN0IG5leHRTdGF0aW9uID0gU1RBVElPTlMuZmluZCgocykgPT4gIXN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmluY2x1ZGVzKHMuaWQpKTtcbiAgICBjb25zdCBhbmNob3IgPSBuZXh0U3RhdGlvblxuICAgICAgPyB0aGlzLmdldFN0YXRpb25Db29yZHMobmV4dFN0YXRpb24uYngsIG5leHRTdGF0aW9uLmJ5KVxuICAgICAgOiB0aGlzLmdldFJlYWN0b3JDb29yZHMoKTtcbiAgICBjb25zdCBvcmJpdFIgPSByICogMS4zMjtcblxuICAgIHN0YXRlLnRlYW1zLmZvckVhY2goKHRlYW0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYW5nbGUgPVxuICAgICAgICB0aGlzLmVsYXBzZWQgKiAwLjkgKyAoaWR4ICogTWF0aC5QSSAqIDIpIC8gTWF0aC5tYXgoMSwgc3RhdGUudGVhbXMubGVuZ3RoKSAtIE1hdGguUEkgLyAyO1xuICAgICAgY29uc3QgcHggPSBhbmNob3IueCArIE1hdGguY29zKGFuZ2xlKSAqIG9yYml0UjtcbiAgICAgIGNvbnN0IHB5ID0gYW5jaG9yLnkgKyBNYXRoLnNpbihhbmdsZSkgKiBvcmJpdFIgKiAwLjY4O1xuICAgICAgY29uc3QgaXNBY3RpdmUgPSBpZHggPT09IHN0YXRlLmFjdGl2ZVRlYW1JbmRleDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBpc0FjdGl2ZSA/IDExIDogOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRlYW0uY29sb3I7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzQWN0aXZlID8gMy41IDogMi41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaXNBY3RpdmUgPyAnI0ZBQ0MxNScgOiAnIzFCMjU0Qic7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGlsbExhYmVsKFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgYmc6IHN0cmluZyxcbiAgICBmZzogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSAnNzAwIDEzcHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgY29uc3QgbWV0cmljcyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KTtcbiAgICBjb25zdCBwYWRYID0gMTE7XG4gICAgY29uc3QgdyA9IG1ldHJpY3Mud2lkdGggKyBwYWRYICogMjtcbiAgICBjb25zdCBoID0gMjQ7XG4gICAgY29uc3QgeCA9IGN4IC0gdyAqIDAuNTtcbiAgICBjb25zdCB5ID0gY3kgLSBoICogMC41O1xuICAgIGNvbnN0IHJhZCA9IDEyO1xuXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJhZCwgeSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgdyAtIHJhZCwgeSk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHksIHggKyB3LCB5ICsgcmFkKTtcbiAgICBjdHgubGluZVRvKHggKyB3LCB5ICsgaCAtIHJhZCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIHcsIHkgKyBoLCB4ICsgdyAtIHJhZCwgeSArIGgpO1xuICAgIGN0eC5saW5lVG8oeCArIHJhZCwgeSArIGgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHgsIHkgKyBoLCB4LCB5ICsgaCAtIHJhZCk7XG4gICAgY3R4LmxpbmVUbyh4LCB5ICsgcmFkKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4LCB5LCB4ICsgcmFkLCB5KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gYmc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRkZGRkZGJztcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gZmc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgY3gsIGN5ICsgMC41KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW50ZXJmYWNlIENvbmZldHRpUGllY2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2hhcGU6ICdyZWN0JyB8ICdjaXJjbGUnIHwgJ3N0YXInO1xufVxuXG5jb25zdCBDT0xPUlMgPSBbXG4gICcjRkY1RTdFJyxcbiAgJyMwMEI4RDknLFxuICAnI0ZGQjAyMCcsXG4gICcjMjJDNTVFJyxcbiAgJyM4QjVDRjYnLFxuICAnI0VDNDg5OScsXG4gICcjRkFDQzE1Jyxcbl07XG5cbmV4cG9ydCBjbGFzcyBDb25mZXR0aVN5c3RlbSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBwaWVjZXM6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUgZm9yIGNvbmZldHRpJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfVxuXG4gIGJ1cnN0KHg/OiBudW1iZXIsIHk/OiBudW1iZXIsIGNvdW50ID0gNDgpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHggPz8gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHkgPz8gdGhpcy5oZWlnaHQgKiAwLjQyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BlZWQgPSAxODAgKyBNYXRoLnJhbmRvbSgpICogMzgwO1xuICAgICAgY29uc3Qgc2hhcGVzOiBBcnJheTwncmVjdCcgfCAnY2lyY2xlJyB8ICdzdGFyJz4gPSBbJ3JlY3QnLCAnY2lyY2xlJywgJ3N0YXInXTtcbiAgICAgIHRoaXMucGllY2VzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMTYwLFxuICAgICAgICBzaXplOiA2ICsgTWF0aC5yYW5kb20oKSAqIDcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlNbaSAlIENPTE9SUy5sZW5ndGhdLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdnJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTEsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMSArIE1hdGgucmFuZG9tKCkgKiAwLjksXG4gICAgICAgIHNoYXBlOiBzaGFwZXNbaSAlIHNoYXBlcy5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgY2VsZWJyYXRpb25TaG93ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5idXJzdCh0aGlzLndpZHRoICogMC4yNSwgdGhpcy5oZWlnaHQgKiAwLjM1LCAzNik7XG4gICAgdGhpcy5idXJzdCh0aGlzLndpZHRoICogMC41LCB0aGlzLmhlaWdodCAqIDAuMjgsIDQ4KTtcbiAgICB0aGlzLmJ1cnN0KHRoaXMud2lkdGggKiAwLjc1LCB0aGlzLmhlaWdodCAqIDAuMzUsIDM2KTtcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGllY2VzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGdyYXZpdHkgPSA3NjA7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGllY2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5waWVjZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBpZWNlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eCAqPSBNYXRoLnBvdygwLjk2LCBkdCAqIDYwKTtcbiAgICAgIHAudnkgKz0gZ3Jhdml0eSAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnJvdCArPSBwLnZyb3QgKiBkdDtcbiAgICB9XG4gIH1cblxuICByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5jdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICBpZiAodGhpcy5waWVjZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGllY2VzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBNYXRoLnBvdyhwLmxpZmUgLyBwLm1heExpZmUsIDIpKTtcbiAgICAgIHRoaXMuY3R4LnNhdmUoKTtcbiAgICAgIHRoaXMuY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICB0aGlzLmN0eC50cmFuc2xhdGUocC54LCBwLnkpO1xuICAgICAgdGhpcy5jdHgucm90YXRlKHAucm90KTtcbiAgICAgIHRoaXMuY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICB0aGlzLmN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICAgIHRoaXMuY3R4LmxpbmVXaWR0aCA9IDEuNTtcblxuICAgICAgaWYgKHAuc2hhcGUgPT09ICdyZWN0Jykge1xuICAgICAgICB0aGlzLmN0eC5maWxsUmVjdCgtcC5zaXplICogMC42LCAtcC5zaXplICogMC4zNSwgcC5zaXplICogMS4yLCBwLnNpemUgKiAwLjcpO1xuICAgICAgICB0aGlzLmN0eC5zdHJva2VSZWN0KC1wLnNpemUgKiAwLjYsIC1wLnNpemUgKiAwLjM1LCBwLnNpemUgKiAxLjIsIHAuc2l6ZSAqIDAuNyk7XG4gICAgICB9IGVsc2UgaWYgKHAuc2hhcGUgPT09ICdjaXJjbGUnKSB7XG4gICAgICAgIHRoaXMuY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmN0eC5hcmMoMCwgMCwgcC5zaXplICogMC40NSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XG4gICAgICAgIHRoaXMuY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgNTsgcysrKSB7XG4gICAgICAgICAgY29uc3QgYTEgPSAocyAqIDIgKiBNYXRoLlBJKSAvIDUgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgICBjb25zdCBhMiA9IGExICsgTWF0aC5QSSAvIDU7XG4gICAgICAgICAgY29uc3QgcjEgPSBwLnNpemUgKiAwLjY1O1xuICAgICAgICAgIGNvbnN0IHIyID0gcC5zaXplICogMC4zO1xuICAgICAgICAgIGlmIChzID09PSAwKSB0aGlzLmN0eC5tb3ZlVG8oTWF0aC5jb3MoYTEpICogcjEsIE1hdGguc2luKGExKSAqIHIxKTtcbiAgICAgICAgICBlbHNlIHRoaXMuY3R4LmxpbmVUbyhNYXRoLmNvcyhhMSkgKiByMSwgTWF0aC5zaW4oYTEpICogcjEpO1xuICAgICAgICAgIHRoaXMuY3R4LmxpbmVUbyhNYXRoLmNvcyhhMikgKiByMiwgTWF0aC5zaW4oYTIpICogcjIpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICB0aGlzLmN0eC5maWxsKCk7XG4gICAgICAgIHRoaXMuY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgdGhpcy5jdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdG9yYWdlKGtleTogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGY/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIFByb21pc2UucmVzb2x2ZShwZi5nZXRJdGVtKGtleSkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHR5cGVvZiByZXN1bHQgPT09ICdzdHJpbmcnKSByZXR1cm4gcmVzdWx0O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCBiYWNrIHNhZmVseVxuICB9XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIGNvbnN0IHBmID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmPy5zZXRJdGVtKSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBQcm9taXNlLnJlc29sdmUocGYuc2V0SXRlbShrZXksIHZhbHVlKSksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDUwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsIGJhY2sgc2FmZWx5XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIEluLW1lbW9yeSBzdG9yZSBhbHJlYWR5IHVwZGF0ZWRcbiAgfVxufVxuIiwgImltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU3RhdGlvbkNhbGxiYWNrcywgU3RhdGlvbkNsZWFudXAgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIEJvc3NTdGVwIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgYmFkZ2U6IHN0cmluZztcbiAgcHJvbXB0OiBzdHJpbmc7XG4gIGRhdGFTdHJpcDogc3RyaW5nO1xuICBjaG9pY2VzOiBzdHJpbmdbXTtcbiAgY29ycmVjdDogbnVtYmVyO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xufVxuXG5jb25zdCBCT1NTX1NURVBTOiBCb3NzU3RlcFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdTdGFnZSAxOiBDb29sYW50IENvcmUgRGVuc2l0eSBMb2NrJyxcbiAgICBiYWRnZTogJ0RFTlNJVFkgKyBTVUJTVEFOQ0UgSUQnLFxuICAgIGRhdGFTdHJpcDogJ0NvcmUgQmxvY2s6IG0gPSAyNzAgZyBcdTAwQjcgViA9IDEwMCBjbVx1MDBCMyBcdTAwQjcgU2lsdmVyeS1ncmF5IFx1MDBCNyBNZWx0aW5nIFBvaW50ID0gNjYwXHUwMEIwQycsXG4gICAgcHJvbXB0OlxuICAgICAgJ0NhbGN1bGF0ZSB0aGUgY29vbGFudCBibG9ja1x1MjAxOXMgZGVuc2l0eSAoRCA9IG0gLyBWKSwgaWRlbnRpZnkgdGhlIHB1cmUgc3Vic3RhbmNlLCBhbmQgY29uZmlybSB3aGV0aGVyIGl0IHNpbmtzIGludG8gdGhlIHdhdGVyIGNvb2xhbnQgdGFuayAoMS4wIGcvY21cdTAwQjMpIScsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ0QgPSAyLjcgZy9jbVx1MDBCMyBcdTAwQjcgQWx1bWludW0gXHUwMEI3IFNpbmtzIGluIHdhdGVyJyxcbiAgICAgICdEID0gMC4zNyBnL2NtXHUwMEIzIFx1MDBCNyBPYWsgV29vZCBcdTAwQjcgRmxvYXRzIGluIHdhdGVyJyxcbiAgICAgICdEID0gOC45NiBnL2NtXHUwMEIzIFx1MDBCNyBDb3BwZXIgXHUwMEI3IFNpbmtzIGluIHdhdGVyJyxcbiAgICAgICdEID0gMi43IGcvY21cdTAwQjMgXHUwMEI3IEFsdW1pbnVtIFx1MDBCNyBGbG9hdHMgaW4gd2F0ZXInLFxuICAgIF0sXG4gICAgY29ycmVjdDogMCxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdMT0NLIDEgRU5HQUdFRCEgMjcwIGcgXHUwMEY3IDEwMCBjbVx1MDBCMyA9IDIuNyBnL2NtXHUwMEIzIChBbHVtaW51bSksIHdoaWNoIGlzIGRlbnNlciB0aGFuIDEuMCBnL2NtXHUwMEIzIHNvIGl0IHNpbmtzIGNsZWFubHkgaW50byB0aGUgY29vbGFudCBiYXkhJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RhZ2UgMjogUGhhc2UgQ2hhbmdlICYgS2VsdmluIE92ZXJyaWRlJyxcbiAgICBiYWRnZTogJ1BIQVNFIENIQU5HRSArIEtFTFZJTicsXG4gICAgZGF0YVN0cmlwOiAnUmVhY3RvciBTdGVhbTogMTAwXHUwMEIwQyAoMzczIEspIFx1MjE5MiBNdXN0IGNvbmRlbnNlIGJhY2sgaW50byBMaXF1aWQgV2F0ZXInLFxuICAgIHByb21wdDpcbiAgICAgICdUbyBjb25kZW5zZSByZWFjdG9yIHN0ZWFtIChHYXMgXHUyMTkyIExpcXVpZCkgb24gdGhlIGNvb2xpbmcgY3VydmUgcGxhdGVhdSwgd2hhdCB0aGVybWFsIGFjdGlvbiBpcyByZXF1aXJlZFx1MjAxNGFuZCB3aGF0IGlzIDEwMFx1MDBCMEMgaW4gS2VsdmluPycsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ0FkZCBIZWF0IChFbmRvdGhlcm1pYykgXHUwMEI3IDE3MyBLJyxcbiAgICAgICdSZW1vdmUgSGVhdCAoRXhvdGhlcm1pYykgXHUwMEI3IDM3MyBLJyxcbiAgICAgICdBZGQgSGVhdCAoRXhvdGhlcm1pYykgXHUwMEI3IDI3MyBLJyxcbiAgICAgICdSZW1vdmUgSGVhdCAoRW5kb3RoZXJtaWMpIFx1MDBCNyAwIEsnLFxuICAgIF0sXG4gICAgY29ycmVjdDogMSxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdMT0NLIDIgRU5HQUdFRCEgQ29uZGVuc2F0aW9uIGlzIEV4b3RoZXJtaWMgKEhlYXQgcmVtb3ZlZCksIGFuZCAxMDBcdTAwQjBDICsgMjczID0gMzczIEshJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnU3RhZ2UgMzogU2VhbGVkIENoYW1iZXIgQ29uc2VydmF0aW9uIEF1ZGl0JyxcbiAgICBiYWRnZTogJ0NPTlNFUlZBVElPTiBPRiBNQVRURVInLFxuICAgIGRhdGFTdHJpcDogJ0JlZm9yZTogMTIwIGcgTGlxdWlkIEEgKyAzMCBnIFBvd2RlciBCIChTZWFsZWQgQ2hhbWJlcikgXHUyMTkyIEFmdGVyOiBHbG93aW5nIFByZWNpcGl0YXRlICsgR2FzJyxcbiAgICBwcm9tcHQ6XG4gICAgICAnQSBDaGVtaWNhbCBDaGFuZ2UganVzdCBvY2N1cnJlZCBpbnNpZGUgdGhlIHNlYWxlZCBjb250YWlubWVudCBjaGFtYmVyLiBCeSB0aGUgTGF3IG9mIENvbnNlcnZhdGlvbiBvZiBNYXR0ZXIsIHdoYXQgTVVTVCB0aGUgZmluYWwgdG90YWwgbWFzcyBiZT8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICcxMjAgZyAodGhlIHBvd2RlciBkaXNhcHBlYXJlZCknLFxuICAgICAgJzEzNSBnIChnYXMgaGFzIG5lZ2F0aXZlIG1hc3MpJyxcbiAgICAgICcxNTAgZyAodG90YWwgbWFzcyBzdGF5cyBleGFjdGx5IGNvbnNlcnZlZCBpbiBhIGNsb3NlZCBzeXN0ZW0pJyxcbiAgICAgICcxODAgZyAoY2hlbWljYWwgY2hhbmdlcyBjcmVhdGUgbmV3IGF0b21zKScsXG4gICAgXSxcbiAgICBjb3JyZWN0OiAyLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0xPQ0sgMyBFTkdBR0VEISAxMjAgZyArIDMwIGcgPSAxNTAgZyEgTWF0dGVyIGlzIG5ldmVyIGNyZWF0ZWQgb3IgZGVzdHJveWVkIGluIGEgY2xvc2VkIHN5c3RlbS4nLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdTdGFnZSA0OiBGaW5hbCBLaW5ldGljIERhbXBlciBDYWxpYnJhdGlvbicsXG4gICAgYmFkZ2U6ICdLSU5FVElDIFRIRU9SWSArIEFCU09MVVRFIFpFUk8nLFxuICAgIGRhdGFTdHJpcDogJ1RhcmdldDogTG93ZXIgcGFydGljbGUgc3BlZWQgd2l0aG91dCByZWFjaGluZyBBYnNvbHV0ZSBaZXJvICgwIEspJyxcbiAgICBwcm9tcHQ6XG4gICAgICAnV2h5IG11c3QgdGhlIHNhZmV0eSBkYW1wZXIgc3RheSBBQk9WRSAwIEsgKC0yNzNcdTAwQjBDKSBhY2NvcmRpbmcgdG8gS2luZXRpYyBUaGVvcnk/JyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICAnQXQgMCBLIChBYnNvbHV0ZSBaZXJvKSwgbW9sZWN1bGFyIG1vdmVtZW50IHRoZW9yZXRpY2FsbHkgc3RvcHMgY29tcGxldGVseS4nLFxuICAgICAgJ0F0IDAgSywgd2F0ZXIgaW1tZWRpYXRlbHkgYm9pbHMgaW50byBwbGFzbWEuJyxcbiAgICAgICdBdCAwIEssIGRlbnNpdHkgZHJvcHMgdG8gemVybyBhbmQgbWFzcyB2YW5pc2hlcy4nLFxuICAgICAgJzAgSyBpcyB0aGUgZXhhY3Qgc2FtZSB0ZW1wZXJhdHVyZSBhcyAwXHUwMEIwQy4nLFxuICAgIF0sXG4gICAgY29ycmVjdDogMCxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdDT1JFIFNUQUJJTElaRUQgMTAwJSEgWW91IG1hc3RlcmVkIERlbnNpdHksIFBoYXNlIENoYW5nZXMsIENvbnNlcnZhdGlvbiBvZiBNYXR0ZXIsIGFuZCBLaW5ldGljIFRoZW9yeSB0byBzYXZlIHRoZSBsYWIhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudEJvc3NSb3VuZChcbiAgY29udGFpbmVyOiBIVE1MRWxlbWVudCxcbiAgY2I6IFN0YXRpb25DYWxsYmFja3MsXG4gIG9uVmljdG9yeTogKCkgPT4gdm9pZFxuKTogU3RhdGlvbkNsZWFudXAge1xuICBsZXQgc3RlcElkeCA9IDA7XG4gIGxldCBkZXN0cm95ZWQgPSBmYWxzZTtcblxuICBhdWRpby5wbGF5KCdib3NzQWxhcm0nKTtcblxuICBmdW5jdGlvbiByZW5kZXIoKTogdm9pZCB7XG4gICAgaWYgKGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0ZXAgPSBCT1NTX1NURVBTW3N0ZXBJZHhdO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoKHN0ZXBJZHggLyBCT1NTX1NURVBTLmxlbmd0aCkgKiAxMDApO1xuXG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdGF0aW9uLWJvZHkgYm9zcy1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJib3NzLWhlYWRlci1zdHJpcFwiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvcmVhY3Rvcl9jb3JlLnBuZ1wiIGFsdD1cIlJlYWN0b3IgQ29yZVwiIGNsYXNzPVwiYm9zcy1jb3JlLXRodW1iXCIgLz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYm9zcy1oZWFkZXItaW5mb1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJvc3Mta2lja2VyXCI+XHVEODNEXHVERUE4IEZJTkFMIEJPU1MgUk9VTkQgXHUwMEI3IENPUkUgQ09OVEFJTk1FTlQgT1ZFUlJJREU8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJib3NzLXRpdGxlXCI+JHtzdGVwLnRpdGxlfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJvc3MtcHJvZ3Jlc3MtdHJhY2tcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJvc3MtcHJvZ3Jlc3MtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtwY3R9JVwiPjwvZGl2PlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImJvc3MtcHJvZ3Jlc3MtdGV4dFwiPlJlYWN0b3IgU3RhYmlsaXR5OiAke3BjdH0lPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJib3NzLWRhdGEtYmFyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsIG1tLXBpbGwtY29yYWxcIj4ke3N0ZXAuYmFkZ2V9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiYm9zcy1kYXRhLW1vbm9cIj4ke3N0ZXAuZGF0YVN0cmlwfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXF1ZXN0aW9uLWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW0tcXVlc3Rpb24tdGV4dFwiPiR7c3RlcC5wcm9tcHR9PC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLWNob2ljZXNcIj5cbiAgICAgICAgICAgICR7c3RlcC5jaG9pY2VzXG4gICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgKGNoLCBpKSA9PiBgXG4gICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwibW0tY2hvaWNlLWJ0blwiIGRhdGEtaWR4PVwiJHtpfVwiPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tY2hvaWNlLWxldHRlclwiPiR7U3RyaW5nLmZyb21DaGFyQ29kZSg2NSArIGkpfTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4ke2NofTwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICBgXG4gICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtbS1mZWVkYmFja1wiIGlkPVwiYm9zcy1mZWVkYmFja1wiPldvcmsgdG9nZXRoZXIhIE9wZW4geW91ciBEaWdpdGFsIFJlZmVyZW5jZSBUYWJsZXQgYW55dGltZSB0byBkb3VibGUtY2hlY2sgZm9ybXVsYXMuPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGxldCBsb2NrZWQgPSBmYWxzZTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tbS1jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChsb2NrZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgcGljayA9IE51bWJlcihidG4uZGF0YXNldC5pZHgpO1xuICAgICAgICBjb25zdCByZWN0ID0gYnRuLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjb25zdCBmYiA9IGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjYm9zcy1mZWVkYmFjaycpITtcbiAgICAgICAgaWYgKHBpY2sgPT09IHN0ZXAuY29ycmVjdCkge1xuICAgICAgICAgIGxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWNvcnJlY3QnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9IHN0ZXAuZXhwbGFuYXRpb247XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLXN1Y2Nlc3MnO1xuICAgICAgICAgIGNiLmF3YXJkUG9pbnRzKDI1MCwgc3RlcC5leHBsYW5hdGlvbiwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wKTtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgICAgIHN0ZXBJZHgrKztcbiAgICAgICAgICAgIGlmIChzdGVwSWR4ID49IEJPU1NfU1RFUFMubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIG9uVmljdG9yeSgpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgY2IubmV4dFR1cm4oKTtcbiAgICAgICAgICAgICAgcmVuZGVyKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSwgMTA1MCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLXdyb25nJyk7XG4gICAgICAgICAgZmIudGV4dENvbnRlbnQgPVxuICAgICAgICAgICAgJ0NvbnRhaW5tZW50IHdhcm5pbmchIENoZWNrIEQgPSBtL1YsIEsgPSBcdTAwQjBDICsgMjczLCBvciB0aGUgTGF3IG9mIENvbnNlcnZhdGlvbiBvZiBNYXR0ZXIgYW5kIHRyeSBhZ2FpbiEnO1xuICAgICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1lcnJvcic7XG4gICAgICAgICAgY2IucmVjb3JkTWlzcygnT3ZlcnJpZGUgY29kZSByZWplY3RlZFx1MjAxNHRyeSBhZ2FpbiEnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICByZW5kZXIoKTtcbiAgcmV0dXJuICgpID0+IHtcbiAgICBkZXN0cm95ZWQgPSB0cnVlO1xuICB9O1xufVxuIiwgImltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgU3RhdGlvbkNhbGxiYWNrcywgU3RhdGlvbkNsZWFudXAgfSBmcm9tICcuL3R5cGVzJztcblxudHlwZSBNYXR0ZXJTdGF0ZSA9ICdzb2xpZCcgfCAnbGlxdWlkJyB8ICdnYXMnIHwgJ3BsYXNtYSc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBieDogbnVtYmVyO1xuICBieTogbnVtYmVyO1xuICBjaGFyZ2U/OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRGlhZ3JhbUNhcmQge1xuICBpZDogTWF0dGVyU3RhdGU7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGhpbnQ6IHN0cmluZztcbiAgcGxhY2VkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgUXVpelF1ZXN0aW9uIHtcbiAgcHJvbXB0OiBzdHJpbmc7XG4gIGNob2ljZXM6IHN0cmluZ1tdO1xuICBjb3JyZWN0OiBudW1iZXI7XG4gIGV4cGxhbmF0aW9uOiBzdHJpbmc7XG59XG5cbmNvbnN0IFFVSVpfUVVFU1RJT05TOiBRdWl6UXVlc3Rpb25bXSA9IFtcbiAge1xuICAgIHByb21wdDpcbiAgICAgICdBY2NvcmRpbmcgdG8gS2luZXRpYyBUaGVvcnksIHdoYXQgaGFwcGVucyB0byBwYXJ0aWNsZSBtb3Rpb24gYW5kIFRlbXBlcmF0dXJlIHdoZW4gdGhlcm1hbCBlbmVyZ3kgaXMgYWRkZWQgdG8gYSBsaXF1aWQ/JyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICAnUGFydGljbGVzIG1vdmUgZmFzdGVyIGFuZCBhdmVyYWdlIGtpbmV0aWMgZW5lcmd5IChUZW1wZXJhdHVyZSkgaW5jcmVhc2VzLicsXG4gICAgICAnUGFydGljbGVzIGxvY2sgaW50byBhIHJpZ2lkIGdyaWQgYW5kIFRlbXBlcmF0dXJlIGRyb3BzLicsXG4gICAgICAnUGFydGljbGVzIHN0b3AgbW92aW5nIGNvbXBsZXRlbHkgYmVjYXVzZSBlbmVyZ3kgaXMgYWJzb3JiZWQuJyxcbiAgICAgICdQYXJ0aWNsZSBtYXNzIGluY3JlYXNlcyB3aGlsZSBzcGVlZCBzdGF5cyBpZGVudGljYWwuJyxcbiAgICBdLFxuICAgIGNvcnJlY3Q6IDAsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQ29ycmVjdCEgS2luZXRpYyBUaGVvcnkgc3RhdGVzIHRoYXQgVGVtcGVyYXR1cmUgbWVhc3VyZXMgdGhlIGF2ZXJhZ2Uga2luZXRpYyBlbmVyZ3kgb2YgcGFydGljbGVzXHUyMDE0YWRkaW5nIGVuZXJneSBtYWtlcyB0aGVtIG1vdmUgZmFzdGVyLicsXG4gIH0sXG4gIHtcbiAgICBwcm9tcHQ6XG4gICAgICAnT24gdGhlIEtlbHZpbiBzY2FsZSwgd2hhdCBoYXBwZW5zIHRvIG1vbGVjdWxhciBtb3ZlbWVudCBhdCBBYnNvbHV0ZSBaZXJvICgwIEssIG9yIC0yNzNcdTAwQjBDKT8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdNb2xlY3VsZXMgbW92ZSBhdCBtYXhpbXVtIHNwZWVkIGFuZCB0dXJuIGludG8gcGxhc21hLicsXG4gICAgICAnTW9sZWN1bGFyIG1vdmVtZW50IHRoZW9yZXRpY2FsbHkgc3RvcHMgYmVjYXVzZSBraW5ldGljIGVuZXJneSByZWFjaGVzIHplcm8uJyxcbiAgICAgICdXYXRlciBib2lscyByYXBpZGx5IGludG8gc3RlYW0uJyxcbiAgICAgICdQYXJ0aWNsZXMgZXhwYW5kIHRvIGZpbGwgdGhlIGVudGlyZSBjb250YWluZXIuJyxcbiAgICBdLFxuICAgIGNvcnJlY3Q6IDEsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnU3BvdCBvbiEgQWJzb2x1dGUgWmVybyAoMCBLID0gLTI3M1x1MDBCMEMpIGlzIHRoZSBsb3dlc3QgcG9zc2libGUgdGVtcGVyYXR1cmUsIHdoZXJlIG1vbGVjdWxhciBraW5ldGljIGVuZXJneSBhbmQgbW90aW9uIHRoZW9yZXRpY2FsbHkgc3RvcC4nLFxuICB9LFxuICB7XG4gICAgcHJvbXB0OlxuICAgICAgJ0EgbGFiIGNoYW1iZXIgaXMgY29vbGVkIHRvIDI3XHUwMEIwQy4gV2hhdCBpcyB0aGF0IHNhbWUgdGVtcGVyYXR1cmUgb24gdGhlIEtlbHZpbiBzY2FsZT8gKFVzZSBLID0gXHUwMEIwQyArIDI3MyknLFxuICAgIGNob2ljZXM6IFsnMjQ2IEsnLCAnMjczIEsnLCAnMzAwIEsnLCAnMzczIEsnXSxcbiAgICBjb3JyZWN0OiAyLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ05haWxlZCBpdCEgSyA9IDI3XHUwMEIwQyArIDI3MyA9IDMwMCBLLiBOb3RpY2UgYm90aCBzY2FsZXMgdXNlIHRoZSBzYW1lIGRlZ3JlZSBzaXplLCBqdXN0IHNoaWZ0ZWQgYnkgMjczLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gbW91bnRTdGF0aW9uMShcbiAgY29udGFpbmVyOiBIVE1MRWxlbWVudCxcbiAgY2I6IFN0YXRpb25DYWxsYmFja3Ncbik6IFN0YXRpb25DbGVhbnVwIHtcbiAgbGV0IHBoYXNlOiAnZHJhZycgfCAncXVpeicgPSAnZHJhZyc7XG4gIGxldCBxdWl6SWR4ID0gMDtcbiAgbGV0IHNlbGVjdGVkQ2FyZDogTWF0dGVyU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRyYWdnaW5nSWQ6IE1hdHRlclN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkcmFnVGltZXIgPSA0NSArIGNiLmdldEdvZ2dsZXNCb251c1NlYygpO1xuICBsZXQgdGltZXJJbnRlcnZhbDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIGxldCByYWZJZCA9IDA7XG4gIGxldCBkZXN0cm95ZWQgPSBmYWxzZTtcblxuICBjb25zdCBjYXJkczogRGlhZ3JhbUNhcmRbXSA9IFtcbiAgICB7IGlkOiAnZ2FzJywgbGFiZWw6ICdTYW1wbGUgQScsIGhpbnQ6ICdGYXN0LCBmYXIgYXBhcnQsIGZpbGxzIGNvbnRhaW5lcicsIHBsYWNlZDogZmFsc2UgfSxcbiAgICB7IGlkOiAnc29saWQnLCBsYWJlbDogJ1NhbXBsZSBCJywgaGludDogJ1RpZ2h0bHkgcGFja2VkLCB2aWJyYXRlcyBpbiBwbGFjZScsIHBsYWNlZDogZmFsc2UgfSxcbiAgICB7IGlkOiAncGxhc21hJywgbGFiZWw6ICdTYW1wbGUgQycsIGhpbnQ6ICdTdXBlci1oZWF0ZWQgY2hhcmdlZCBpb25zICYgZWxlY3Ryb25zJywgcGxhY2VkOiBmYWxzZSB9LFxuICAgIHsgaWQ6ICdsaXF1aWQnLCBsYWJlbDogJ1NhbXBsZSBEJywgaGludDogJ0Nsb3NlIHRvZ2V0aGVyLCBzbGlkZXMgcGFzdCBmcmVlbHknLCBwbGFjZWQ6IGZhbHNlIH0sXG4gIF07XG5cbiAgY29uc3QgZHJvcFRhcmdldHM6IEFycmF5PHsgaWQ6IE1hdHRlclN0YXRlOyB0aXRsZTogc3RyaW5nOyBjb2xvcjogc3RyaW5nIH0+ID0gW1xuICAgIHsgaWQ6ICdzb2xpZCcsIHRpdGxlOiAnU09MSUQnLCBjb2xvcjogJyMzQjgyRjYnIH0sXG4gICAgeyBpZDogJ2xpcXVpZCcsIHRpdGxlOiAnTElRVUlEJywgY29sb3I6ICcjMDZCNkQ0JyB9LFxuICAgIHsgaWQ6ICdnYXMnLCB0aXRsZTogJ0dBUycsIGNvbG9yOiAnI0Y1OUUwQicgfSxcbiAgICB7IGlkOiAncGxhc21hJywgdGl0bGU6ICdQTEFTTUEnLCBjb2xvcjogJyNFQzQ4OTknIH0sXG4gIF07XG5cbiAgY29uc3QgcGFydGljbGVNYXAgPSBuZXcgTWFwPE1hdHRlclN0YXRlLCBQYXJ0aWNsZVtdPigpO1xuXG4gIGZ1bmN0aW9uIGluaXRQYXJ0aWNsZXMoc3RhdGU6IE1hdHRlclN0YXRlKTogUGFydGljbGVbXSB7XG4gICAgY29uc3QgbGlzdDogUGFydGljbGVbXSA9IFtdO1xuICAgIGlmIChzdGF0ZSA9PT0gJ3NvbGlkJykge1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCA0OyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCA0OyBjKyspIHtcbiAgICAgICAgICBjb25zdCBieCA9IDI2ICsgYyAqIDIwO1xuICAgICAgICAgIGNvbnN0IGJ5ID0gMjIgKyByICogMTg7XG4gICAgICAgICAgbGlzdC5wdXNoKHsgeDogYngsIHk6IGJ5LCB2eDogMCwgdnk6IDAsIGJ4LCBieSB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3RhdGUgPT09ICdsaXF1aWQnKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgICAgY29uc3QgeCA9IDE2ICsgKGkgJSA1KSAqIDE4ICsgTWF0aC5yYW5kb20oKSAqIDY7XG4gICAgICAgIGNvbnN0IHkgPSA0NCArIE1hdGguZmxvb3IoaSAvIDUpICogMTYgKyBNYXRoLnJhbmRvbSgpICogNTtcbiAgICAgICAgbGlzdC5wdXNoKHtcbiAgICAgICAgICB4LFxuICAgICAgICAgIHksXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI4LFxuICAgICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgICBieDogeCxcbiAgICAgICAgICBieTogeSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzdGF0ZSA9PT0gJ2dhcycpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICAgIGxpc3QucHVzaCh7XG4gICAgICAgICAgeDogMTYgKyBNYXRoLnJhbmRvbSgpICogODgsXG4gICAgICAgICAgeTogMTYgKyBNYXRoLnJhbmRvbSgpICogNjgsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEzMCxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTMwLFxuICAgICAgICAgIGJ4OiAwLFxuICAgICAgICAgIGJ5OiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTsgaSsrKSB7XG4gICAgICAgIGxpc3QucHVzaCh7XG4gICAgICAgICAgeDogMTYgKyBNYXRoLnJhbmRvbSgpICogODgsXG4gICAgICAgICAgeTogMTYgKyBNYXRoLnJhbmRvbSgpICogNjgsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2NSxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTY1LFxuICAgICAgICAgIGJ4OiAwLFxuICAgICAgICAgIGJ5OiAwLFxuICAgICAgICAgIGNoYXJnZTogaSAlIDIgPT09IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbGlzdDtcbiAgfVxuXG4gIChbJ3NvbGlkJywgJ2xpcXVpZCcsICdnYXMnLCAncGxhc21hJ10gYXMgTWF0dGVyU3RhdGVbXSkuZm9yRWFjaCgocykgPT5cbiAgICBwYXJ0aWNsZU1hcC5zZXQocywgaW5pdFBhcnRpY2xlcyhzKSlcbiAgKTtcblxuICBmdW5jdGlvbiByZW5kZXIoKTogdm9pZCB7XG4gICAgaWYgKGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgIGlmIChwaGFzZSA9PT0gJ2RyYWcnKSB7XG4gICAgICByZW5kZXJEcmFnUGhhc2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmVuZGVyUXVpelBoYXNlKCk7XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gcmVuZGVyRHJhZ1BoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGJvbnVzVGFnID1cbiAgICAgIGNiLmdldEdvZ2dsZXNCb251c1NlYygpID4gMFxuICAgICAgICA/IGA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC10ZWFsXCI+XHVEODNFXHVERDdEIEdvZ2dsZXMgKyR7Y2IuZ2V0R29nZ2xlc0JvbnVzU2VjKCl9czwvc3Bhbj5gXG4gICAgICAgIDogJyc7XG5cbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1tLXN0YXRpb24tYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW0tc3RlcC1iYXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC1ibHVlXCI+UGFydCAxIG9mIDI6IFBhcnRpY2xlIERpYWdyYW0gTGFiPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbCBtbS1waWxsLXdhcm5cIiBpZD1cInMxLXRpbWVyXCI+XHUyM0YxICR7ZHJhZ1RpbWVyfXM8L3NwYW4+XG4gICAgICAgICAgJHtib251c1RhZ31cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwibW0taW5zdHJ1Y3Rpb25cIj5cbiAgICAgICAgICA8c3Ryb25nPkRyYWcgJiBkcm9wPC9zdHJvbmc+IChvciB0YXAgYSBzYW1wbGUsIHRoZW4gdGFwIGEgcG9kKSB0byBtYXRjaCBlYWNoIGFuaW1hdGVkIHBhcnRpY2xlIGRpYWdyYW0gdG8gaXRzIDxzdHJvbmc+U3RhdGUgb2YgTWF0dGVyPC9zdHJvbmc+IVxuICAgICAgICA8L3A+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzMS1ncmlkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInMxLWNvbFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXN1YmhlYWRcIj5BbmltYXRlZCBQYXJ0aWNsZSBTYW1wbGVzPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiczEtY2FyZHNcIiBpZD1cInMxLWNhcmRzXCI+XG4gICAgICAgICAgICAgICR7Y2FyZHNcbiAgICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgICAgKGMpID0+IGBcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiczEtY2FyZCAke2MucGxhY2VkID8gJ2lzLXBsYWNlZCcgOiAnJ30gJHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZWN0ZWRDYXJkID09PSBjLmlkID8gJ2lzLXNlbGVjdGVkJyA6ICcnXG4gICAgICAgICAgICAgICAgICB9XCJcbiAgICAgICAgICAgICAgICAgICAgIGRyYWdnYWJsZT1cIiR7IWMucGxhY2VkfVwiXG4gICAgICAgICAgICAgICAgICAgICBkYXRhLWNhcmQ9XCIke2MuaWR9XCI+XG4gICAgICAgICAgICAgICAgICA8Y2FudmFzIGNsYXNzPVwiczEtbWluaS1jYW52YXNcIiB3aWR0aD1cIjEyMFwiIGhlaWdodD1cIjk2XCIgZGF0YS1zdGF0ZT1cIiR7Yy5pZH1cIj48L2NhbnZhcz5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMS1jYXJkLW1ldGFcIj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInMxLWNhcmQtdGl0bGVcIj4ke2MubGFiZWx9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMS1jYXJkLWhpbnRcIj4ke2MucGxhY2VkID8gJ01hdGNoZWQgXHUyNzEzJyA6ICdPYnNlcnZlIG1vdGlvbid9PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiczEtY29sXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwibW0tc3ViaGVhZFwiPkNvbnRhaW5tZW50IFBvZHM8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMS1wb2RzXCIgaWQ9XCJzMS1wb2RzXCI+XG4gICAgICAgICAgICAgICR7ZHJvcFRhcmdldHNcbiAgICAgICAgICAgICAgICAubWFwKCh0KSA9PiB7XG4gICAgICAgICAgICAgICAgICBjb25zdCBtYXRjaGVkID0gY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdC5pZCAmJiBjLnBsYWNlZCk7XG4gICAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzMS1wb2QgJHttYXRjaGVkID8gJ2lzLW1hdGNoZWQnIDogJyd9XCIgZGF0YS1wb2Q9XCIke3QuaWR9XCIgc3R5bGU9XCItLXBvZC1jb2xvcjoke3QuY29sb3J9XCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMS1wb2QtdGl0bGVcIj4ke3QudGl0bGV9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMS1wb2Qtc3RhdHVzXCI+JHtcbiAgICAgICAgICAgICAgICAgICAgICBtYXRjaGVkID8gYFx1MjcxMyAke21hdGNoZWQubGFiZWx9IExvY2tlZCFgIDogJ0Ryb3Agb3IgVGFwIEhlcmUnXG4gICAgICAgICAgICAgICAgICAgIH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1mZWVkYmFja1wiIGlkPVwiczEtZmVlZGJhY2tcIj5UaXA6IFdhdGNoIGhvdyB0aWdodGx5IHBhY2tlZCBhbmQgZmFzdCB0aGUgcGFydGljbGVzIG1vdmUhPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gV2lyZSBkcmFnICYgdGFwIGhhbmRsZXJzXG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuczEtY2FyZDpub3QoLmlzLXBsYWNlZCknKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgaWQgPSBlbC5kYXRhc2V0LmNhcmQgYXMgTWF0dGVyU3RhdGU7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgc2VsZWN0ZWRDYXJkID0gc2VsZWN0ZWRDYXJkID09PSBpZCA/IG51bGwgOiBpZDtcbiAgICAgICAgcmVuZGVyRHJhZ1BoYXNlKCk7XG4gICAgICB9KTtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2RyYWdzdGFydCcsIChlKSA9PiB7XG4gICAgICAgIGRyYWdnaW5nSWQgPSBpZDtcbiAgICAgICAgc2VsZWN0ZWRDYXJkID0gaWQ7XG4gICAgICAgIGUuZGF0YVRyYW5zZmVyPy5zZXREYXRhKCd0ZXh0L3BsYWluJywgaWQpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5zMS1wb2Q6bm90KC5pcy1tYXRjaGVkKScpLmZvckVhY2goKHBvZCkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0SWQgPSBwb2QuZGF0YXNldC5wb2QgYXMgTWF0dGVyU3RhdGU7XG4gICAgICBwb2QuYWRkRXZlbnRMaXN0ZW5lcignZHJhZ292ZXInLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHBvZC5jbGFzc0xpc3QuYWRkKCdpcy1vdmVyJyk7XG4gICAgICB9KTtcbiAgICAgIHBvZC5hZGRFdmVudExpc3RlbmVyKCdkcmFnbGVhdmUnLCAoKSA9PiBwb2QuY2xhc3NMaXN0LnJlbW92ZSgnaXMtb3ZlcicpKTtcbiAgICAgIHBvZC5hZGRFdmVudExpc3RlbmVyKCdkcm9wJywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBwb2QuY2xhc3NMaXN0LnJlbW92ZSgnaXMtb3ZlcicpO1xuICAgICAgICBjb25zdCBkcm9wcGVkID0gKGUuZGF0YVRyYW5zZmVyPy5nZXREYXRhKCd0ZXh0L3BsYWluJykgfHwgZHJhZ2dpbmdJZCkgYXMgTWF0dGVyU3RhdGUgfCBudWxsO1xuICAgICAgICBpZiAoZHJvcHBlZCkgYXR0ZW1wdE1hdGNoKGRyb3BwZWQsIHRhcmdldElkLCBwb2QpO1xuICAgICAgfSk7XG4gICAgICBwb2QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChzZWxlY3RlZENhcmQpIHtcbiAgICAgICAgICBhdHRlbXB0TWF0Y2goc2VsZWN0ZWRDYXJkLCB0YXJnZXRJZCwgcG9kKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBhdHRlbXB0TWF0Y2goc2FtcGxlSWQ6IE1hdHRlclN0YXRlLCBwb2RJZDogTWF0dGVyU3RhdGUsIHBvZEVsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSBwb2RFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBpZiAoc2FtcGxlSWQgPT09IHBvZElkKSB7XG4gICAgICBjb25zdCBjYXJkID0gY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2FtcGxlSWQpO1xuICAgICAgaWYgKGNhcmQpIGNhcmQucGxhY2VkID0gdHJ1ZTtcbiAgICAgIHNlbGVjdGVkQ2FyZCA9IG51bGw7XG4gICAgICBkcmFnZ2luZ0lkID0gbnVsbDtcbiAgICAgIGNiLmF3YXJkUG9pbnRzKFxuICAgICAgICAxMDAsXG4gICAgICAgIGBBd2Vzb21lISAke3BvZElkLnRvVXBwZXJDYXNlKCl9IHBhcnRpY2xlIG1vdGlvbiBtYXRjaGVkIWAsXG4gICAgICAgIHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyLFxuICAgICAgICByZWN0LnRvcCArIHJlY3QuaGVpZ2h0IC8gMlxuICAgICAgKTtcbiAgICAgIGlmIChjYXJkcy5ldmVyeSgoYykgPT4gYy5wbGFjZWQpKSB7XG4gICAgICAgIGlmICh0aW1lckludGVydmFsKSBjbGVhckludGVydmFsKHRpbWVySW50ZXJ2YWwpO1xuICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICBpZiAoZGVzdHJveWVkKSByZXR1cm47XG4gICAgICAgICAgcGhhc2UgPSAncXVpeic7XG4gICAgICAgICAgY2IubmV4dFR1cm4oKTtcbiAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgfSwgNjUwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJlbmRlckRyYWdQaGFzZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjYi5yZWNvcmRNaXNzKFxuICAgICAgICBgTm90IHF1aXRlISBMb29rIGNsb3NlbHkgYXQgcGFydGljbGUgc3BhY2luZyBhbmQgc3BlZWQgZm9yICR7cG9kSWQudG9VcHBlckNhc2UoKX0uYFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGZiID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzMS1mZWVkYmFjaycpO1xuICAgICAgaWYgKGZiKSB7XG4gICAgICAgIGZiLnRleHRDb250ZW50ID0gYFRyeSBhZ2FpbiEgU29saWRzIHZpYnJhdGUgaW4gcGxhY2UsIGxpcXVpZHMgc2xpZGUsIGdhc2VzIHpvb20gZnJlZWx5LCBhbmQgcGxhc21hIGdsb3dzIHdpdGggY2hhcmdlZCBpb25zLmA7XG4gICAgICAgIGZiLmNsYXNzTGlzdC5hZGQoJ2lzLWVycm9yJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gcmVuZGVyUXVpelBoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHEgPSBRVUlaX1FVRVNUSU9OU1txdWl6SWR4XTtcbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1tLXN0YXRpb24tYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW0tc3RlcC1iYXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC1ibHVlXCI+UGFydCAyIG9mIDI6IEtpbmV0aWMgVGhlb3J5ICYgS2VsdmluICgke3F1aXpJZHggKyAxfS8ke1FVSVpfUVVFU1RJT05TLmxlbmd0aH0pPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2NiLmFjdGl2ZVRlYW1Db2xvcigpfTtjb2xvcjojZmZmXCI+JHtjYi5hY3RpdmVUZWFtTmFtZSgpfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1xdWVzdGlvbi1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXF1ZXN0aW9uLXRleHRcIj4ke3EucHJvbXB0fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtbS1jaG9pY2VzXCIgaWQ9XCJzMS1jaG9pY2VzXCI+XG4gICAgICAgICAgICAke3EuY2hvaWNlc1xuICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgIChjaCwgaSkgPT4gYFxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWNob2ljZS1idG5cIiBkYXRhLWlkeD1cIiR7aX1cIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLWNob2ljZS1sZXR0ZXJcIj4ke1N0cmluZy5mcm9tQ2hhckNvZGUoNjUgKyBpKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4+JHtjaH08L3NwYW4+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgYFxuICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW0tZmVlZGJhY2tcIiBpZD1cInMxLXEtZmVlZGJhY2tcIj5TZWxlY3QgdGhlIGJlc3Qgc2NpZW50aWZpYyBleHBsYW5hdGlvbi48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgbGV0IGxvY2tlZCA9IGZhbHNlO1xuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1tLWNob2ljZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKGxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoYnRuLmRhdGFzZXQuaWR4KTtcbiAgICAgICAgY29uc3QgcmVjdCA9IGJ0bi5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgY29uc3QgZmIgPSBjb250YWluZXIucXVlcnlTZWxlY3RvcignI3MxLXEtZmVlZGJhY2snKSE7XG4gICAgICAgIGlmIChpZHggPT09IHEuY29ycmVjdCkge1xuICAgICAgICAgIGxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWNvcnJlY3QnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9IHEuZXhwbGFuYXRpb247XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLXN1Y2Nlc3MnO1xuICAgICAgICAgIGNiLmF3YXJkUG9pbnRzKDEyMCwgcS5leHBsYW5hdGlvbiwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wKTtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgICAgIHF1aXpJZHgrKztcbiAgICAgICAgICAgIGlmIChxdWl6SWR4ID49IFFVSVpfUVVFU1RJT05TLmxlbmd0aCkge1xuICAgICAgICAgICAgICBjYi5vbkNvbXBsZXRlKDEpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgY2IubmV4dFR1cm4oKTtcbiAgICAgICAgICAgICAgcmVuZGVyUXVpelBoYXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSwgOTUwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnaXMtd3JvbmcnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9ICdOb3QgcXVpdGUhIENoZWNrIHlvdXIgRGlnaXRhbCBSZWZlcmVuY2UgVGFibGV0IGZvciBLaW5ldGljIFRoZW9yeSAmIEtlbHZpbiB0aXBzLic7XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLWVycm9yJztcbiAgICAgICAgICBjYi5yZWNvcmRNaXNzKCdJbmNvcnJlY3QgY2hvaWNlXHUyMDE0dHJ5IGFnYWluIScpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIExpdmUgcGFydGljbGUgYW5pbWF0aW9uIGxvb3BcbiAgbGV0IGxhc3RUID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGZ1bmN0aW9uIGFuaW1hdGVQYXJ0aWNsZXMobm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoZGVzdHJveWVkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCAobm93IC0gbGFzdFQpIC8gMTAwMCk7XG4gICAgbGFzdFQgPSBub3c7XG5cbiAgICBpZiAocGhhc2UgPT09ICdkcmFnJykge1xuICAgICAgY29uc3QgY2FudmFzZXMgPSBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MQ2FudmFzRWxlbWVudD4oJy5zMS1taW5pLWNhbnZhcycpO1xuICAgICAgY2FudmFzZXMuZm9yRWFjaCgoY2FudmFzKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0YXRlID0gY2FudmFzLmRhdGFzZXQuc3RhdGUgYXMgTWF0dGVyU3RhdGU7XG4gICAgICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgICBjb25zdCBsaXN0ID0gcGFydGljbGVNYXAuZ2V0KHN0YXRlKTtcbiAgICAgICAgaWYgKCFjdHggfHwgIWxpc3QpIHJldHVybjtcblxuICAgICAgICBjdHguY2xlYXJSZWN0KDAsIDAsIGNhbnZhcy53aWR0aCwgY2FudmFzLmhlaWdodCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzdGF0ZSA9PT0gJ3BsYXNtYScgPyAnIzFFMUI0QicgOiAnI0Y4RkFGQyc7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBjYW52YXMud2lkdGgsIGNhbnZhcy5oZWlnaHQpO1xuXG4gICAgICAgIC8vIENvbnRhaW5lciB3YWxsc1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguc3Ryb2tlUmVjdCgyLCAyLCBjYW52YXMud2lkdGggLSA0LCBjYW52YXMuaGVpZ2h0IC0gNCk7XG5cbiAgICAgICAgY29uc3QgdGltZSA9IG5vdyAqIDAuMDAxO1xuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgbGlzdCkge1xuICAgICAgICAgIGlmIChzdGF0ZSA9PT0gJ3NvbGlkJykge1xuICAgICAgICAgICAgcC54ID0gcC5ieCArIE1hdGguc2luKHRpbWUgKiAxOCArIHAuYnkpICogMS40O1xuICAgICAgICAgICAgcC55ID0gcC5ieSArIE1hdGguY29zKHRpbWUgKiAxNiArIHAuYngpICogMS40O1xuICAgICAgICAgIH0gZWxzZSBpZiAoc3RhdGUgPT09ICdsaXF1aWQnKSB7XG4gICAgICAgICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgICAgICAgIGlmIChwLnggPCAxMiB8fCBwLnggPiAxMDgpIHAudnggKj0gLTE7XG4gICAgICAgICAgICBpZiAocC55IDwgMzggfHwgcC55ID4gODYpIHAudnkgKj0gLTE7XG4gICAgICAgICAgICBwLnggPSBNYXRoLm1heCgxMiwgTWF0aC5taW4oMTA4LCBwLngpKTtcbiAgICAgICAgICAgIHAueSA9IE1hdGgubWF4KDM4LCBNYXRoLm1pbig4NiwgcC55KSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICAgICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgICAgICAgaWYgKHAueCA8IDEwIHx8IHAueCA+IDExMCkgcC52eCAqPSAtMTtcbiAgICAgICAgICAgIGlmIChwLnkgPCAxMCB8fCBwLnkgPiA4NikgcC52eSAqPSAtMTtcbiAgICAgICAgICAgIHAueCA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMTAsIHAueCkpO1xuICAgICAgICAgICAgcC55ID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDg2LCBwLnkpKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhwLngsIHAueSwgc3RhdGUgPT09ICdzb2xpZCcgPyA2LjUgOiA1LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgICBpZiAoc3RhdGUgPT09ICdzb2xpZCcpIGN0eC5maWxsU3R5bGUgPSAnIzNCODJGNic7XG4gICAgICAgICAgZWxzZSBpZiAoc3RhdGUgPT09ICdsaXF1aWQnKSBjdHguZmlsbFN0eWxlID0gJyMwNkI2RDQnO1xuICAgICAgICAgIGVsc2UgaWYgKHN0YXRlID09PSAnZ2FzJykgY3R4LmZpbGxTdHlsZSA9ICcjRjU5RTBCJztcbiAgICAgICAgICBlbHNlIGN0eC5maWxsU3R5bGUgPSBwLmNoYXJnZSA/ICcjRjQ3MkI2JyA6ICcjMzhCREY4JztcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0YXRlID09PSAncGxhc21hJyA/ICcjRkZGRkZGJyA6ICcjMUIyNTRCJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAgIGlmIChzdGF0ZSA9PT0gJ3BsYXNtYScpIHtcbiAgICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICAgICAgICBjdHguZm9udCA9ICdib2xkIDhweCBzYW5zLXNlcmlmJztcbiAgICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgICAgIGN0eC5maWxsVGV4dChwLmNoYXJnZSA/ICcrJyA6ICdcdTIyMTInLCBwLngsIHAueSArIDAuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICByYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmltYXRlUGFydGljbGVzKTtcbiAgfVxuXG4gIHRpbWVySW50ZXJ2YWwgPSB3aW5kb3cuc2V0SW50ZXJ2YWwoKCkgPT4ge1xuICAgIGlmIChwaGFzZSAhPT0gJ2RyYWcnIHx8IGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgIGlmIChkcmFnVGltZXIgPiAwKSB7XG4gICAgICBkcmFnVGltZXItLTtcbiAgICAgIGNvbnN0IGVsID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzMS10aW1lcicpO1xuICAgICAgaWYgKGVsKSBlbC50ZXh0Q29udGVudCA9IGBcdTIzRjEgJHtkcmFnVGltZXJ9c2A7XG4gICAgfVxuICB9LCAxMDAwKTtcblxuICByZW5kZXIoKTtcbiAgcmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoYW5pbWF0ZVBhcnRpY2xlcyk7XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkZXN0cm95ZWQgPSB0cnVlO1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHJhZklkKTtcbiAgICBpZiAodGltZXJJbnRlcnZhbCkgY2xlYXJJbnRlcnZhbCh0aW1lckludGVydmFsKTtcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFN0YXRpb25DYWxsYmFja3MsIFN0YXRpb25DbGVhbnVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBDdXJ2ZVRhc2sge1xuICBwcm9tcHQ6IHN0cmluZztcbiAgdGFyZ2V0U2VnbWVudDogJ0EnIHwgJ0InIHwgJ0MnIHwgJ0QnIHwgJ0UnO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xufVxuXG5jb25zdCBDVVJWRV9UQVNLUzogQ3VydmVUYXNrW10gPSBbXG4gIHtcbiAgICBwcm9tcHQ6XG4gICAgICAnQ2xpY2sgdGhlIHNlZ21lbnQgb24gdGhlIGhlYXRpbmcgY3VydmUgd2hlcmUgdGhlIHN1YnN0YW5jZSBpcyBNRUxUSU5HIChhIFBoYXNlIENoYW5nZSBmcm9tIHNvbGlkIHRvIGxpcXVpZCB3aGVyZSBUZW1wZXJhdHVyZSBzdGF5cyBmbGF0IGF0IDBcdTAwQjBDKS4nLFxuICAgIHRhcmdldFNlZ21lbnQ6ICdCJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdFeGFjdCEgU2VnbWVudCBCIGlzIHRoZSBtZWx0aW5nIHBsYXRlYXUgKDBcdTAwQjBDKS4gQWRkZWQgSGVhdCBicmVha3MgcGFydGljbGUgYXR0cmFjdGlvbnMgaW5zdGVhZCBvZiByYWlzaW5nIFRlbXBlcmF0dXJlIScsXG4gIH0sXG4gIHtcbiAgICBwcm9tcHQ6XG4gICAgICAnQ2xpY2sgdGhlIHNlZ21lbnQgd2hlcmUgdGhlIHN1YnN0YW5jZSBpcyBhIExJUVVJRCB3YXJtaW5nIHVwIGZyb20gMFx1MDBCMEMgdG8gMTAwXHUwMEIwQyBhcyBwYXJ0aWNsZXMgZ2FpbiBraW5ldGljIGVuZXJneS4nLFxuICAgIHRhcmdldFNlZ21lbnQ6ICdDJyxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdDb3JyZWN0ISBBbG9uZyBTZWdtZW50IEMsIGxpcXVpZCB3YXRlciBhYnNvcmJzIEhlYXQgYW5kIGl0cyBUZW1wZXJhdHVyZSBjbGltYnMgc3RlYWRpbHkuJyxcbiAgfSxcbiAge1xuICAgIHByb21wdDpcbiAgICAgICdDbGljayB0aGUgVkFQT1JJWkFUSU9OIChib2lsaW5nKSBwbGF0ZWF1IHdoZXJlIGxpcXVpZCB0dXJucyBpbnRvIGdhcyBhdCAxMDBcdTAwQjBDIChhbiBFbmRvdGhlcm1pYyBQaGFzZSBDaGFuZ2UpLicsXG4gICAgdGFyZ2V0U2VnbWVudDogJ0QnLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1Nwb3Qgb24hIFNlZ21lbnQgRCBpcyB0aGUgMTAwXHUwMEIwQyBib2lsaW5nIHBsYXRlYXVcdTIwMTRhbiBFbmRvdGhlcm1pYyBQaHlzaWNhbCBDaGFuZ2UhJyxcbiAgfSxcbl07XG5cbmludGVyZmFjZSBQaGFzZVF1ZXN0aW9uIHtcbiAgcHJvbXB0OiBzdHJpbmc7XG4gIGNob2ljZXM6IHN0cmluZ1tdO1xuICBjb3JyZWN0OiBudW1iZXI7XG4gIGV4cGxhbmF0aW9uOiBzdHJpbmc7XG59XG5cbmNvbnN0IFBIQVNFX1FVRVNUSU9OUzogUGhhc2VRdWVzdGlvbltdID0gW1xuICB7XG4gICAgcHJvbXB0OlxuICAgICAgJ0RyeSBpY2UgKHNvbGlkIENPXHUyMDgyKSB0dXJucyBkaXJlY3RseSBpbnRvIGdhcyB3aXRob3V0IGJlY29taW5nIGEgbGlxdWlkIGZpcnN0LiBXaGF0IFBoYXNlIENoYW5nZSBpcyB0aGlzLCBhbmQgaXMgaXQgRW5kb3RoZXJtaWMgb3IgRXhvdGhlcm1pYz8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdTdWJsaW1hdGlvbiBcdTIwMTQgRW5kb3RoZXJtaWMgKGFic29yYnMgSGVhdCknLFxuICAgICAgJ0RlcG9zaXRpb24gXHUyMDE0IEV4b3RoZXJtaWMgKHJlbGVhc2VzIEhlYXQpJyxcbiAgICAgICdDb25kZW5zYXRpb24gXHUyMDE0IEV4b3RoZXJtaWMgKHJlbGVhc2VzIEhlYXQpJyxcbiAgICAgICdGcmVlemluZyBcdTIwMTQgRW5kb3RoZXJtaWMgKGFic29yYnMgSGVhdCknLFxuICAgIF0sXG4gICAgY29ycmVjdDogMCxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdCcmlsbGlhbnQhIFNvbGlkIFx1MjE5MiBHYXMgaXMgU3VibGltYXRpb24sIHdoaWNoIGlzIEVuZG90aGVybWljIGJlY2F1c2UgcGFydGljbGVzIG11c3QgYWJzb3JiIEhlYXQgdG8gYnJlYWsgZnJlZS4nLFxuICB9LFxuICB7XG4gICAgcHJvbXB0OlxuICAgICAgJ1dhdGVyIHZhcG9yIGluIHdhcm0gYWlyIGZvcm1zIGZyb3N0IGNyeXN0YWxzIGRpcmVjdGx5IG9uIGEgZnJlZXppbmcgd2luZG93IChHYXMgXHUyMTkyIFNvbGlkKS4gTmFtZSB0aGlzIFBoYXNlIENoYW5nZSEnLFxuICAgIGNob2ljZXM6IFsnU3VibGltYXRpb24nLCAnVmFwb3JpemF0aW9uJywgJ0RlcG9zaXRpb24gKEV4b3RoZXJtaWMpJywgJ01lbHRpbmcgKEVuZG90aGVybWljKSddLFxuICAgIGNvcnJlY3Q6IDIsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnQ29ycmVjdCEgR2FzIFx1MjE5MiBTb2xpZCBpcyBEZXBvc2l0aW9uLCBhbiBFeG90aGVybWljIGNoYW5nZSB0aGF0IHJlbGVhc2VzIEhlYXQgYXMgcGFydGljbGVzIGxvY2sgaW50byBjcnlzdGFscy4nLFxuICB9LFxuICB7XG4gICAgcHJvbXB0OlxuICAgICAgJ1doeSBpcyBldmVyeSBQaGFzZSBDaGFuZ2UgKG1lbHRpbmcsIGZyZWV6aW5nLCB2YXBvcml6YXRpb24sIGNvbmRlbnNhdGlvbikgY2xhc3NpZmllZCBhcyBhIFBoeXNpY2FsIENoYW5nZSByYXRoZXIgdGhhbiBhIENoZW1pY2FsIENoYW5nZT8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdCZWNhdXNlIGEgYnJhbmQtbmV3IGNoZW1pY2FsIHN1YnN0YW5jZSBpcyBmb3JtZWQuJyxcbiAgICAgICdCZWNhdXNlIHRoZSBjaGVtaWNhbCBpZGVudGl0eSAoZS5nLiwgSFx1MjA4Mk8pIHN0YXlzIHRoZSBzYW1lXHUyMDE0b25seSBwYXJ0aWNsZSBzcGFjaW5nIGFuZCBlbmVyZ3kgY2hhbmdlLicsXG4gICAgICAnQmVjYXVzZSBtYXNzIGlzIGRlc3Ryb3llZCBkdXJpbmcgYm9pbGluZy4nLFxuICAgICAgJ0JlY2F1c2UgcGhhc2UgY2hhbmdlcyBjYW4gbmV2ZXIgYmUgcmV2ZXJzZWQuJyxcbiAgICBdLFxuICAgIGNvcnJlY3Q6IDEsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnWWVzISBJY2UsIGxpcXVpZCB3YXRlciwgYW5kIHN0ZWFtIGFyZSBhbGwgc3RpbGwgSFx1MjA4Mk9cdTIwMTRtYWtpbmcgZXZlcnkgUGhhc2UgQ2hhbmdlIGEgcmV2ZXJzaWJsZSBQaHlzaWNhbCBDaGFuZ2UuJyxcbiAgfSxcbl07XG5cbi8vIE5vcm1hbGl6ZWQgY3VydmUgcG9pbnRzIG9uIGNhbnZhcyAoeDogMC4uMSwgeTogdGVtcCAwLi4xKVxuY29uc3QgU0VHTUVOVFM6IEFycmF5PHtcbiAgaWQ6ICdBJyB8ICdCJyB8ICdDJyB8ICdEJyB8ICdFJztcbiAgeDE6IG51bWJlcjtcbiAgeTE6IG51bWJlcjtcbiAgeDI6IG51bWJlcjtcbiAgeTI6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgbGFiZWw6IHN0cmluZztcbn0+ID0gW1xuICB7IGlkOiAnQScsIHgxOiAwLjEyLCB5MTogMC44NCwgeDI6IDAuMjUsIHkyOiAwLjY4LCBjb2xvcjogJyMzQjgyRjYnLCBsYWJlbDogJ0EnIH0sXG4gIHsgaWQ6ICdCJywgeDE6IDAuMjUsIHkxOiAwLjY4LCB4MjogMC40NCwgeTI6IDAuNjgsIGNvbG9yOiAnIzA2QjZENCcsIGxhYmVsOiAnQicgfSxcbiAgeyBpZDogJ0MnLCB4MTogMC40NCwgeTE6IDAuNjgsIHgyOiAwLjYyLCB5MjogMC4zMCwgY29sb3I6ICcjMTBCOTgxJywgbGFiZWw6ICdDJyB9LFxuICB7IGlkOiAnRCcsIHgxOiAwLjYyLCB5MTogMC4zMCwgeDI6IDAuODMsIHkyOiAwLjMwLCBjb2xvcjogJyNGNTlFMEInLCBsYWJlbDogJ0QnIH0sXG4gIHsgaWQ6ICdFJywgeDE6IDAuODMsIHkxOiAwLjMwLCB4MjogMC45NCwgeTI6IDAuMTQsIGNvbG9yOiAnI0VDNDg5OScsIGxhYmVsOiAnRScgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudFN0YXRpb24yKFxuICBjb250YWluZXI6IEhUTUxFbGVtZW50LFxuICBjYjogU3RhdGlvbkNhbGxiYWNrc1xuKTogU3RhdGlvbkNsZWFudXAge1xuICBsZXQgcGhhc2U6ICdjdXJ2ZScgfCAncXVpeicgPSAnY3VydmUnO1xuICBsZXQgY3VydmVJZHggPSAwO1xuICBsZXQgcXVpeklkeCA9IDA7XG4gIGxldCBkZXN0cm95ZWQgPSBmYWxzZTtcblxuICBmdW5jdGlvbiByZW5kZXIoKTogdm9pZCB7XG4gICAgaWYgKGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgIGlmIChwaGFzZSA9PT0gJ2N1cnZlJykgcmVuZGVyQ3VydmVQaGFzZSgpO1xuICAgIGVsc2UgcmVuZGVyUXVpelBoYXNlKCk7XG4gIH1cblxuICBmdW5jdGlvbiByZW5kZXJDdXJ2ZVBoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHRhc2sgPSBDVVJWRV9UQVNLU1tjdXJ2ZUlkeF07XG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdGF0aW9uLWJvZHlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXN0ZXAtYmFyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsIG1tLXBpbGwtY29yYWxcIj5QYXJ0IDEgb2YgMjogSW50ZXJhY3RpdmUgSGVhdGluZyBDdXJ2ZSAoJHtjdXJ2ZUlkeCArIDF9LyR7Q1VSVkVfVEFTS1MubGVuZ3RofSk8L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2IuYWN0aXZlVGVhbUNvbG9yKCl9O2NvbG9yOiNmZmZcIj4ke2NiLmFjdGl2ZVRlYW1OYW1lKCl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJtbS1pbnN0cnVjdGlvblwiPiR7dGFzay5wcm9tcHR9PC9wPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiczItY3VydmUtd3JhcFwiPlxuICAgICAgICAgIDxjYW52YXMgaWQ9XCJzMi1jdXJ2ZS1jYW52YXNcIiB3aWR0aD1cIjY0MFwiIGhlaWdodD1cIjI3MFwiPjwvY2FudmFzPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMi1zZWctYnV0dG9uc1wiPlxuICAgICAgICAgICAgJHtTRUdNRU5UUy5tYXAoXG4gICAgICAgICAgICAgIChzKSA9PiBgXG4gICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwibW0tYnRuIG1tLWJ0bi1zbSBzMi1zZWctYnRuXCIgZGF0YS1zZWc9XCIke3MuaWR9XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7cy5jb2xvcn07Y29sb3I6I2ZmZlwiPlxuICAgICAgICAgICAgICAgIFNlZ21lbnQgJHtzLmlkfVxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIGBcbiAgICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW0tZmVlZGJhY2tcIiBpZD1cInMyLWZlZWRiYWNrXCI+Q2xpY2sgZGlyZWN0bHkgb24gdGhlIGdyYXBoIGxpbmUgT1IgdGFwIGEgU2VnbWVudCBidXR0b24gKEFcdTIwMTNFKS48L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBjYW52YXMgPSBjb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MQ2FudmFzRWxlbWVudD4oJyNzMi1jdXJ2ZS1jYW52YXMnKSE7XG4gICAgZHJhd0N1cnZlKGNhbnZhcywgbnVsbCk7XG5cbiAgICBsZXQgbG9ja2VkID0gZmFsc2U7XG4gICAgY29uc3QgaGFuZGxlUGljayA9IChzZWdJZDogJ0EnIHwgJ0InIHwgJ0MnIHwgJ0QnIHwgJ0UnLCBjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKGxvY2tlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgZmIgPSBjb250YWluZXIucXVlcnlTZWxlY3RvcignI3MyLWZlZWRiYWNrJykhO1xuICAgICAgaWYgKHNlZ0lkID09PSB0YXNrLnRhcmdldFNlZ21lbnQpIHtcbiAgICAgICAgbG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgZHJhd0N1cnZlKGNhbnZhcywgc2VnSWQpO1xuICAgICAgICBmYi50ZXh0Q29udGVudCA9IHRhc2suZXhwbGFuYXRpb247XG4gICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1zdWNjZXNzJztcbiAgICAgICAgY2IuYXdhcmRQb2ludHMoMTI1LCB0YXNrLmV4cGxhbmF0aW9uLCBjbGllbnRYLCBjbGllbnRZKTtcbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgaWYgKGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgICAgICAgIGN1cnZlSWR4Kys7XG4gICAgICAgICAgaWYgKGN1cnZlSWR4ID49IENVUlZFX1RBU0tTLmxlbmd0aCkge1xuICAgICAgICAgICAgcGhhc2UgPSAncXVpeic7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNiLm5leHRUdXJuKCk7XG4gICAgICAgICAgcmVuZGVyKCk7XG4gICAgICAgIH0sIDk1MCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmYi50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ05vdCB0aGF0IHNlZ21lbnQhIFJlbWVtYmVyOiBmbGF0IGhvcml6b250YWwgcGxhdGVhdXMgYXJlIFBoYXNlIENoYW5nZXMgKDBcdTAwQjBDIG1lbHRpbmcsIDEwMFx1MDBCMEMgYm9pbGluZyk7IHNsb3BlZCBzZWdtZW50cyBhcmUgc2luZ2xlIHN0YXRlcyB3YXJtaW5nIHVwLic7XG4gICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1lcnJvcic7XG4gICAgICAgIGNiLnJlY29yZE1pc3MoJ1RyeSBhbm90aGVyIHNlZ21lbnQgb24gdGhlIGhlYXRpbmcgY3VydmUhJyk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgbnggPSAoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGg7XG4gICAgICBjb25zdCBueSA9IChlLmNsaWVudFkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodDtcbiAgICAgIGxldCBiZXN0OiAnQScgfCAnQicgfCAnQycgfCAnRCcgfCAnRScgPSAnQSc7XG4gICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgcyBvZiBTRUdNRU5UUykge1xuICAgICAgICBjb25zdCBteCA9IChzLngxICsgcy54MikgKiAwLjU7XG4gICAgICAgIGNvbnN0IG15ID0gKHMueTEgKyBzLnkyKSAqIDAuNTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QobnggLSBteCwgbnkgLSBteSk7XG4gICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgICAgYmVzdCA9IHMuaWQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBoYW5kbGVQaWNrKGJlc3QsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLnMyLXNlZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgY29uc3QgcmVjdCA9IGJ0bi5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgaGFuZGxlUGljayhcbiAgICAgICAgICBidG4uZGF0YXNldC5zZWcgYXMgJ0EnIHwgJ0InIHwgJ0MnIHwgJ0QnIHwgJ0UnLFxuICAgICAgICAgIHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyLFxuICAgICAgICAgIHJlY3QudG9wXG4gICAgICAgICk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGRyYXdDdXJ2ZShjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBoaWdobGlnaHQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSBjYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIEJhY2tncm91bmQgZ3JpZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0ZGRkZGRic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjRTJFOEYwJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBmb3IgKGxldCB4ID0gNzA7IHggPCB3IC0gMjA7IHggKz0gNDUpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgMTgpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoIC0gMzgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMzA7IHkgPCBoIC0gMzg7IHkgKz0gMzYpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzAsIHkpO1xuICAgICAgY3R4LmxpbmVUbyh3IC0gMjAsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIERhc2hlZCByZWZlcmVuY2UgdGVtcCBsaW5lcyAoMFx1MDBCMEMgJiAxMDBcdTAwQjBDKVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFs2LCA2XSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM5NEEzQjgnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oNzAsIDAuNjggKiBoKTtcbiAgICBjdHgubGluZVRvKHcgLSAyMCwgMC42OCAqIGgpO1xuICAgIGN0eC5tb3ZlVG8oNzAsIDAuMzAgKiBoKTtcbiAgICBjdHgubGluZVRvKHcgLSAyMCwgMC4zMCAqIGgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQXhlc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg3MCwgMTgpO1xuICAgIGN0eC5saW5lVG8oNzAsIGggLSAzOCk7XG4gICAgY3R4LmxpbmVUbyh3IC0gMjAsIGggLSAzOCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQXhpcyBsYWJlbHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxQjI1NEInO1xuICAgIGN0eC5mb250ID0gJzcwMCAxM3B4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnMTAwXHUwMEIwQycsIDY0LCAwLjMwICogaCArIDQpO1xuICAgIGN0eC5maWxsVGV4dCgnMFx1MDBCMEMnLCA2NCwgMC42OCAqIGggKyA0KTtcbiAgICBjdHguZmlsbFRleHQoJy0yMFx1MDBCMEMnLCA2NCwgMC44NCAqIGggKyA0KTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTNweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICBjdHguZmlsbFRleHQoJ1RpbWUgLyBUaGVybWFsIEVuZXJneSBBZGRlZCAoRW5kb3RoZXJtaWMgXHUyMTkyKScsIHcgKiAwLjU0LCBoIC0gMTIpO1xuXG4gICAgLy8gRHJhdyBzZWdtZW50c1xuICAgIGZvciAoY29uc3QgcyBvZiBTRUdNRU5UUykge1xuICAgICAgY29uc3QgeDEgPSBzLngxICogdztcbiAgICAgIGNvbnN0IHkxID0gcy55MSAqIGg7XG4gICAgICBjb25zdCB4MiA9IHMueDIgKiB3O1xuICAgICAgY29uc3QgeTIgPSBzLnkyICogaDtcbiAgICAgIGNvbnN0IGlzSGkgPSBoaWdobGlnaHQgPT09IHMuaWQ7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgxLCB5MSk7XG4gICAgICBjdHgubGluZVRvKHgyLCB5Mik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNIaSA/IDE0IDogMTA7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgIGN0eC5saW5lVG8oeDIsIHkyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNIaSA/IDkgOiA2O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBMYWJlbCBiYWRnZSBhdCBtaWRwb2ludFxuICAgICAgY29uc3QgbXggPSAoeDEgKyB4MikgKiAwLjU7XG4gICAgICBjb25zdCBteSA9ICh5MSArIHkyKSAqIDAuNSAtIDIwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhteCwgbXksIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNGRkZGRkYnO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDE0cHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQocy5sYWJlbCwgbXgsIG15ICsgMC41KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gcmVuZGVyUXVpelBoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHEgPSBQSEFTRV9RVUVTVElPTlNbcXVpeklkeF07XG4gICAgY29udGFpbmVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdGF0aW9uLWJvZHlcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXN0ZXAtYmFyXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsIG1tLXBpbGwtY29yYWxcIj5QYXJ0IDIgb2YgMjogUGhhc2UgVHJhbnNpdGlvbnMgKCR7cXVpeklkeCArIDF9LyR7UEhBU0VfUVVFU1RJT05TLmxlbmd0aH0pPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2NiLmFjdGl2ZVRlYW1Db2xvcigpfTtjb2xvcjojZmZmXCI+JHtjYi5hY3RpdmVUZWFtTmFtZSgpfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1xdWVzdGlvbi1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXF1ZXN0aW9uLXRleHRcIj4ke3EucHJvbXB0fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtbS1jaG9pY2VzXCI+XG4gICAgICAgICAgICAke3EuY2hvaWNlc1xuICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgIChjaCwgaSkgPT4gYFxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWNob2ljZS1idG5cIiBkYXRhLWlkeD1cIiR7aX1cIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLWNob2ljZS1sZXR0ZXJcIj4ke1N0cmluZy5mcm9tQ2hhckNvZGUoNjUgKyBpKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4+JHtjaH08L3NwYW4+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgYFxuICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW0tZmVlZGJhY2tcIiBpZD1cInMyLXEtZmVlZGJhY2tcIj5DaG9vc2UgdGhlIGNvcnJlY3QgcGhhc2UgY2hhbmdlIHJ1bGUuPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGxldCBsb2NrZWQgPSBmYWxzZTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tbS1jaG9pY2UtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChsb2NrZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmlkeCk7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBidG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGNvbnN0IGZiID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzMi1xLWZlZWRiYWNrJykhO1xuICAgICAgICBpZiAoaWR4ID09PSBxLmNvcnJlY3QpIHtcbiAgICAgICAgICBsb2NrZWQgPSB0cnVlO1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdpcy1jb3JyZWN0Jyk7XG4gICAgICAgICAgZmIudGV4dENvbnRlbnQgPSBxLmV4cGxhbmF0aW9uO1xuICAgICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1zdWNjZXNzJztcbiAgICAgICAgICBjYi5hd2FyZFBvaW50cygxMjUsIHEuZXhwbGFuYXRpb24sIHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyLCByZWN0LnRvcCk7XG4gICAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgICBpZiAoZGVzdHJveWVkKSByZXR1cm47XG4gICAgICAgICAgICBxdWl6SWR4Kys7XG4gICAgICAgICAgICBpZiAocXVpeklkeCA+PSBQSEFTRV9RVUVTVElPTlMubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIGNiLm9uQ29tcGxldGUoMik7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBjYi5uZXh0VHVybigpO1xuICAgICAgICAgICAgICByZW5kZXJRdWl6UGhhc2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LCA5NTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdpcy13cm9uZycpO1xuICAgICAgICAgIGZiLnRleHRDb250ZW50ID0gJ05vdCBxdWl0ZSEgQ2hlY2sgRW5kb3RoZXJtaWMgKGFic29yYnMgaGVhdCkgdnMuIEV4b3RoZXJtaWMgKHJlbGVhc2VzIGhlYXQpLic7XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLWVycm9yJztcbiAgICAgICAgICBjYi5yZWNvcmRNaXNzKCdUcnkgYWdhaW4hJyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcmVuZGVyKCk7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGVzdHJveWVkID0gdHJ1ZTtcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBTdGF0aW9uQ2FsbGJhY2tzLCBTdGF0aW9uQ2xlYW51cCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVG9vbFRhc2sge1xuICB0eXBlOiAnY3lsaW5kZXInIHwgJ3RoZXJtb21ldGVyJyB8ICdiYWxhbmNlJyB8ICdtYXRjaCc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHByb21wdDogc3RyaW5nO1xuICBjaG9pY2VzOiBzdHJpbmdbXTtcbiAgY29ycmVjdDogbnVtYmVyO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xufVxuXG5jb25zdCBUT09MX1RBU0tTOiBUb29sVGFza1tdID0gW1xuICB7XG4gICAgdHlwZTogJ2N5bGluZGVyJyxcbiAgICB0aXRsZTogJ0dyYWR1YXRlZCBDeWxpbmRlciBNZW5pc2N1cyBSZWFkaW5nJyxcbiAgICBwcm9tcHQ6XG4gICAgICAnUmVhZCB0aGUgbGlxdWlkIHZvbHVtZSBhdCB0aGUgQk9UVE9NIG9mIHRoZSBjdXJ2ZWQgbWVuaXNjdXMgaW4gdGhpcyBncmFkdWF0ZWQgY3lsaW5kZXIgKG1MKS4nLFxuICAgIGNob2ljZXM6IFsnMzQgbUwnLCAnMzYgbUwnLCAnMzggbUwnLCAnNDAgbUwnXSxcbiAgICBjb3JyZWN0OiAxLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1Nwb3Qgb24hIEFsd2F5cyByZWFkIGEgZ3JhZHVhdGVkIGN5bGluZGVyIGF0IGV5ZSBsZXZlbCBmcm9tIHRoZSBsb3dlc3QgcG9pbnQgKGJvdHRvbSkgb2YgdGhlIG1lbmlzY3VzOiAzNiBtTC4nLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ3RoZXJtb21ldGVyJyxcbiAgICB0aXRsZTogJ0R1YWwgQ2Vsc2l1cyAvIEtlbHZpbiBUaGVybW9tZXRlcicsXG4gICAgcHJvbXB0OlxuICAgICAgJ1JlYWQgdGhlIENlbHNpdXMgdGVtcGVyYXR1cmUgb24gdGhlIGxhYiB0aGVybW9tZXRlciBhbmQgY29udmVydCBpdCB0byBLZWx2aW4gKEsgPSBcdTAwQjBDICsgMjczKS4nLFxuICAgIGNob2ljZXM6IFsnMjBcdTAwQjBDIC8gMjkzIEsnLCAnMjVcdTAwQjBDIC8gMjk4IEsnLCAnMzBcdTAwQjBDIC8gMzAzIEsnLCAnMzVcdTAwQjBDIC8gMzA4IEsnXSxcbiAgICBjb3JyZWN0OiAxLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0NvcnJlY3QhIFRoZSByZWQgY29sdW1uIHNpdHMgcmlnaHQgYXQgMjVcdTAwQjBDLCBhbmQgMjUgKyAyNzMgPSAyOTggSy4nLFxuICB9LFxuICB7XG4gICAgdHlwZTogJ2JhbGFuY2UnLFxuICAgIHRpdGxlOiAnQ2xvc2VkLVN5c3RlbSBCYWxhbmNlICYgQ29uc2VydmF0aW9uIG9mIE1hdHRlcicsXG4gICAgcHJvbXB0OlxuICAgICAgJ0Egc2VhbGVkIGZsYXNrIGhvbGRzIDQ1LjAgZyBvZiB2aW5lZ2FyIGFuZCAxNS4wIGcgb2YgYmFraW5nIHNvZGEgKDYwLjAgZyB0b3RhbCkuIEFmdGVyIHRoZXkgcmVhY3QgYW5kIGZpenogaW50byBDT1x1MjA4MiBnYXMgaW5zaWRlIHRoZSBTRUFMRUQgZmxhc2ssIHdoYXQgZG9lcyB0aGUgYmFsYW5jZSByZWFkPycsXG4gICAgY2hvaWNlczogWyc0NS4wIGcgKGdhcyB3ZWlnaHMgbm90aGluZyknLCAnNTIuNSBnIChzb21lIG1hc3MgdmFuaXNoZXMpJywgJzYwLjAgZyAodG90YWwgbWFzcyBpcyBjb25zZXJ2ZWQpJywgJzc1LjAgZyAoYnViYmxlcyBhZGQgbWFzcyknXSxcbiAgICBjb3JyZWN0OiAyLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1llcyEgQnkgdGhlIExhdyBvZiBDb25zZXJ2YXRpb24gb2YgTWF0dGVyLCB0b3RhbCBtYXNzIGluIGEgY2xvc2VkIHN5c3RlbSBzdGF5cyBleGFjdGx5IDYwLjAgZyBiZWZvcmUgYW5kIGFmdGVyIGEgQ2hlbWljYWwgQ2hhbmdlLicsXG4gIH0sXG4gIHtcbiAgICB0eXBlOiAnbWF0Y2gnLFxuICAgIHRpdGxlOiAnTGFiIEVxdWlwbWVudCBQdXJwb3NlIE1hdGNoJyxcbiAgICBwcm9tcHQ6XG4gICAgICAnQSBzdHVkZW50IG5lZWRzIHRvIGZpbmQgdGhlIHZvbHVtZSBvZiBhbiBpcnJlZ3VsYXIgbWV0YWwgcm9jayB1c2luZyB3YXRlciBkaXNwbGFjZW1lbnQuIFdoaWNoIGxhYiB0b29sIGdpdmVzIHRoZSBtb3N0IGFjY3VyYXRlIHZvbHVtZSBtZWFzdXJlbWVudD8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdUcmlwbGUtQmVhbSBCYWxhbmNlJyxcbiAgICAgICdHcmFkdWF0ZWQgQ3lsaW5kZXInLFxuICAgICAgJ0NlbHNpdXMgVGhlcm1vbWV0ZXInLFxuICAgICAgJ0J1bnNlbiBCdXJuZXInLFxuICAgIF0sXG4gICAgY29ycmVjdDogMSxcbiAgICBleHBsYW5hdGlvbjpcbiAgICAgICdDb3JyZWN0ISBBIEdyYWR1YXRlZCBDeWxpbmRlciBhY2N1cmF0ZWx5IG1lYXN1cmVzIGxpcXVpZCB2b2x1bWUgYW5kIGlycmVndWxhciBzb2xpZCB2b2x1bWUgdmlhIHdhdGVyIGRpc3BsYWNlbWVudCAoVl9maW5hbCBcdTIyMTIgVl9pbml0aWFsKS4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50U3RhdGlvbjMoXG4gIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsXG4gIGNiOiBTdGF0aW9uQ2FsbGJhY2tzXG4pOiBTdGF0aW9uQ2xlYW51cCB7XG4gIGxldCBpZHggPSAwO1xuICBsZXQgZGVzdHJveWVkID0gZmFsc2U7XG5cbiAgZnVuY3Rpb24gcmVuZGVyKCk6IHZvaWQge1xuICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICBjb25zdCB0YXNrID0gVE9PTF9UQVNLU1tpZHhdO1xuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW0tc3RhdGlvbi1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdGVwLWJhclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbCBtbS1waWxsLXB1cnBsZVwiPkxhYiBJbnN0cnVtZW50ICR7aWR4ICsgMX0vJHtUT09MX1RBU0tTLmxlbmd0aH06ICR7dGFzay50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2IuYWN0aXZlVGVhbUNvbG9yKCl9O2NvbG9yOiNmZmZcIj4ke2NiLmFjdGl2ZVRlYW1OYW1lKCl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInMzLWxheW91dFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMy12aXN1YWxcIj5cbiAgICAgICAgICAgIDxjYW52YXMgaWQ9XCJzMy1jYW52YXNcIiB3aWR0aD1cIjI2MFwiIGhlaWdodD1cIjIzMFwiPjwvY2FudmFzPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzMy1xYVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXF1ZXN0aW9uLXRleHRcIj4ke3Rhc2sucHJvbXB0fTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLWNob2ljZXNcIj5cbiAgICAgICAgICAgICAgJHt0YXNrLmNob2ljZXNcbiAgICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgICAgKGNoLCBpKSA9PiBgXG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtbS1jaG9pY2UtYnRuXCIgZGF0YS1pZHg9XCIke2l9XCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLWNob2ljZS1sZXR0ZXJcIj4ke1N0cmluZy5mcm9tQ2hhckNvZGUoNjUgKyBpKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3Bhbj4ke2NofTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtbS1mZWVkYmFja1wiIGlkPVwiczMtZmVlZGJhY2tcIj5JbnNwZWN0IHRoZSBpbnN0cnVtZW50IGNhcmVmdWxseSBiZWZvcmUgYW5zd2VyaW5nITwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBjYW52YXMgPSBjb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MQ2FudmFzRWxlbWVudD4oJyNzMy1jYW52YXMnKSE7XG4gICAgZHJhd0luc3RydW1lbnQoY2FudmFzLCB0YXNrLnR5cGUpO1xuXG4gICAgbGV0IGxvY2tlZCA9IGZhbHNlO1xuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1tLWNob2ljZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKGxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBwaWNrID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmlkeCk7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBidG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGNvbnN0IGZiID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzMy1mZWVkYmFjaycpITtcbiAgICAgICAgaWYgKHBpY2sgPT09IHRhc2suY29ycmVjdCkge1xuICAgICAgICAgIGxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWNvcnJlY3QnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9IHRhc2suZXhwbGFuYXRpb247XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLXN1Y2Nlc3MnO1xuICAgICAgICAgIGNiLmF3YXJkUG9pbnRzKDEyNSwgdGFzay5leHBsYW5hdGlvbiwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wKTtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgICAgIGlkeCsrO1xuICAgICAgICAgICAgaWYgKGlkeCA+PSBUT09MX1RBU0tTLmxlbmd0aCkge1xuICAgICAgICAgICAgICBjYi5vbkNvbXBsZXRlKDMpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgY2IubmV4dFR1cm4oKTtcbiAgICAgICAgICAgICAgcmVuZGVyKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSwgOTUwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnaXMtd3JvbmcnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9ICdDaGVjayB0aGUgc2NhbGUgbWFya2luZ3MgY2xvc2VseSBhbmQgdHJ5IGFnYWluISc7XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLWVycm9yJztcbiAgICAgICAgICBjYi5yZWNvcmRNaXNzKCdUYWtlIGFub3RoZXIgY2xvc2UgbG9vayBhdCB0aGUgaW5zdHJ1bWVudCEnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBkcmF3SW5zdHJ1bWVudChjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCB0eXBlOiBUb29sVGFza1sndHlwZSddKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCB3ID0gY2FudmFzLndpZHRoO1xuICAgIGNvbnN0IGggPSBjYW52YXMuaGVpZ2h0O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjRjhGQUZDJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodHlwZSA9PT0gJ2N5bGluZGVyJykge1xuICAgICAgLy8gR3JhZHVhdGVkIGN5bGluZGVyIDIwIHRvIDUwIG1MOyBtZW5pc2N1cyBib3R0b20gYXQgMzYgbUxcbiAgICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICAgIGNvbnN0IHRvcFkgPSAyNjtcbiAgICAgIGNvbnN0IGJvdFkgPSAxOTg7XG4gICAgICBjb25zdCBjeWxXID0gNzY7XG5cbiAgICAgIC8vIEJhc2VcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0NCRDVFMSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoY3ggLSA1NiwgYm90WSwgMTEyLCAxNiwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBMaXF1aWQgdXAgdG8gMzYgbUwgKHNjYWxlOiAyMCBhdCBib3RZLTEwLCA1MCBhdCB0b3BZKzE2KVxuICAgICAgY29uc3QgdmFsVG9ZID0gKG1sOiBudW1iZXIpID0+IGJvdFkgLSAxMCAtICgobWwgLSAyMCkgLyAzMCkgKiAoYm90WSAtIHRvcFkgLSAyNik7XG4gICAgICBjb25zdCB5MzYgPSB2YWxUb1koMzYpO1xuICAgICAgY29uc3QgeTM3ID0gdmFsVG9ZKDM3LjQpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzOEJERjgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIGN5bFcgLyAyICsgMiwgeTM3KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4LCB5MzYgKyA3LCBjeCArIGN5bFcgLyAyIC0gMiwgeTM3KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyBjeWxXIC8gMiAtIDIsIGJvdFkpO1xuICAgICAgY3R4LmxpbmVUbyhjeCAtIGN5bFcgLyAyICsgMiwgYm90WSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBNZW5pc2N1cyBoaWdobGlnaHRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDI4NEM3JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gY3lsVyAvIDIgKyAzLCB5MzcpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3gsIHkzNiArIDcsIGN4ICsgY3lsVyAvIDIgLSAzLCB5MzcpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBHbGFzcyB3YWxsc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQjI1NEInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlUmVjdChjeCAtIGN5bFcgLyAyLCB0b3BZLCBjeWxXLCBib3RZIC0gdG9wWSk7XG5cbiAgICAgIC8vIFRpY2sgbWFya3MgZXZlcnkgMiBtTFxuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxQjI1NEInO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGZvciAobGV0IG1sID0gMjA7IG1sIDw9IDUwOyBtbCArPSAyKSB7XG4gICAgICAgIGNvbnN0IHkgPSB2YWxUb1kobWwpO1xuICAgICAgICBjb25zdCBtYWpvciA9IG1sICUgMTAgPT09IDA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhjeCAtIGN5bFcgLyAyLCB5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhjeCAtIGN5bFcgLyAyICsgKG1ham9yID8gMjIgOiAxMiksIHkpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSBtYWpvciA/IDIuNSA6IDEuNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBpZiAobWFqb3IpIHtcbiAgICAgICAgICBjdHguZmlsbFRleHQoYCR7bWx9YCwgY3ggKyBjeWxXIC8gMiArIDgsIHkgKyA0KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBFeWUtbGV2ZWwgcG9pbnRlciBhdCAzNiBtTFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNFMTFENDgnO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs0LCAzXSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3ggLSBjeWxXIC8gMiAtIDI2LCB5MzYgKyAzLjUpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIGN5bFcgLyAyICsgNCwgeTM2ICsgMy41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfSBlbHNlIGlmICh0eXBlID09PSAndGhlcm1vbWV0ZXInKSB7XG4gICAgICBjb25zdCBjeCA9IHcgKiAwLjQ1O1xuICAgICAgLy8gT3V0ZXIgZ2xhc3MgdHViZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkZGRkZGJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChjeCAtIDE0LCAyMiwgMjgsIDE1MiwgMTQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQnVsYlxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgMTg2LCAyMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRUY0NDQ0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFNjYWxlOiAwXHUwMEIwQyBhdCB5PTE2MCwgNTBcdTAwQjBDIGF0IHk9MzUgLT4gMjVcdTAwQjBDIGF0IHk9OTcuNVxuICAgICAgY29uc3QgY1RvWSA9IChjOiBudW1iZXIpID0+IDE2MCAtIChjIC8gNTApICogMTI1O1xuICAgICAgY29uc3QgeTI1ID0gY1RvWSgyNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNFRjQ0NDQnO1xuICAgICAgY3R4LmZpbGxSZWN0KGN4IC0gNiwgeTI1LCAxMiwgMTgwIC0geTI1KTtcblxuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxQjI1NEInO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDw9IDUwOyBjICs9IDUpIHtcbiAgICAgICAgY29uc3QgeSA9IGNUb1koYyk7XG4gICAgICAgIGNvbnN0IG1ham9yID0gYyAlIDEwID09PSAwO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3ggKyAxNCwgeSk7XG4gICAgICAgIGN0eC5saW5lVG8oY3ggKyAobWFqb3IgPyAyOCA6IDIyKSwgeSk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IG1ham9yID8gMi41IDogMS41O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGlmIChtYWpvcikge1xuICAgICAgICAgIGN0eC5maWxsVGV4dChgJHtjfVx1MDBCMENgLCBjeCArIDMyLCB5ICsgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzAyODRDNyc7XG4gICAgICBjdHguZmlsbFRleHQoJ0sgPSBcdTAwQjBDICsgMjczJywgdyAqIDAuNSwgMjIwKTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdiYWxhbmNlJykge1xuICAgICAgLy8gU2VhbGVkIGZsYXNrIG9uIGRpZ2l0YWwgYmFsYW5jZVxuICAgICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgICAgLy8gRGlnaXRhbCBzY2FsZSBiYXNlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNFMkU4RjAnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQjI1NEInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGN4IC0gODgsIDE0MiwgMTc2LCA2MiwgMTIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gUGFuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5NEEzQjgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdChjeCAtIDY0LCAxMzAsIDEyOCwgMTIsIDQpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gTENEIHJlYWRvdXRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBGMTcyQSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KGN4IC0gNTYsIDE1NiwgMTEyLCAzNCwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNEFERTgwJztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxOHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCc/Py4/IGcnLCBjeCwgMTc5KTtcblxuICAgICAgLy8gU2VhbGVkIEVybGVubWV5ZXIgZmxhc2sgd2l0aCBzdG9wcGVyICYgZml6eiBidWJibGVzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gMTQsIDUyKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyAxNCwgNTIpO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIDQyLCAxMjgpO1xuICAgICAgY3R4LmxpbmVUbyhjeCAtIDQyLCAxMjgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRTBGMkZFJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gTGlxdWlkIGluc2lkZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCAtIDI4LCA5NCk7XG4gICAgICBjdHgubGluZVRvKGN4ICsgMjgsIDk0KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggKyA0MCwgMTI2KTtcbiAgICAgIGN0eC5saW5lVG8oY3ggLSA0MCwgMTI2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4QkRGOCc7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBSdWJiZXIgc3RvcHBlciBzZWFsaW5nIHRoZSBmbGFza1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkY2QjZCJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoY3ggLSAxNiwgMzYsIDMyLCAxOCwgNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxQjI1NEInO1xuICAgICAgY3R4LmZvbnQgPSAnNzAwIDEycHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHguZmlsbFRleHQoJ1NFQUxFRCBDTE9TRUQgU1lTVEVNJywgY3gsIDI0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV2F0ZXIgZGlzcGxhY2VtZW50IGlsbHVzdHJhdGlvblxuICAgICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkVGM0M3JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LnJvdW5kUmVjdCgyMiwgMjIsIHcgLSA0NCwgaCAtIDQ0LCAxNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZm9udCA9ICc2NHB4IHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdcdUQ4M0VcdURERUEgKyBcdUQ4M0VcdURFQTgnLCBjeCwgMTE4KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzFCMjU0Qic7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTRweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC5maWxsVGV4dCgnSXJyZWd1bGFyIFJvY2sgVm9sdW1lJywgY3gsIDE2Mik7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTJweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnVl9yb2NrID0gVl9maW5hbCAtIFZfaW5pdGlhbCcsIGN4LCAxODQpO1xuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGRlc3Ryb3llZCA9IHRydWU7XG4gIH07XG59XG4iLCAiaW1wb3J0IHsgU1VCU1RBTkNFX1RBQkxFIH0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgeyBTdGF0aW9uQ2FsbGJhY2tzLCBTdGF0aW9uQ2xlYW51cCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRGVuc2l0eUNhc2Uge1xuICB0aXRsZTogc3RyaW5nO1xuICBtYXNzRzogbnVtYmVyO1xuICB2b2x1bWVDbTM6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgbWVsdGluZ1BvaW50QzogbnVtYmVyO1xuICBleHBlY3RlZERlbnNpdHk6IG51bWJlcjtcbiAgZXhwZWN0ZWRTdWJzdGFuY2U6IHN0cmluZztcbiAgZmxvYXRzOiBib29sZWFuO1xuICBwcm9tcHQ6IHN0cmluZztcbn1cblxuY29uc3QgQ0FTRVM6IERlbnNpdHlDYXNlW10gPSBbXG4gIHtcbiAgICB0aXRsZTogJ1Vua25vd24gU2FtcGxlICMxJyxcbiAgICBtYXNzRzogNTQsXG4gICAgdm9sdW1lQ20zOiAyMCxcbiAgICBjb2xvcjogJ1NpbHZlcnktZ3JheScsXG4gICAgbWVsdGluZ1BvaW50QzogNjYwLFxuICAgIGV4cGVjdGVkRGVuc2l0eTogMi43LFxuICAgIGV4cGVjdGVkU3Vic3RhbmNlOiAnQWx1bWludW0nLFxuICAgIGZsb2F0czogZmFsc2UsXG4gICAgcHJvbXB0OlxuICAgICAgJ0NhbGN1bGF0ZSBEID0gbSAvIFYsIHByZWRpY3Qgd2hldGhlciBpdCBmbG9hdHMgb3Igc2lua3MgaW4gd2F0ZXIgKDEuMCBnL2NtXHUwMEIzKSwgYW5kIGlkZW50aWZ5IHRoZSBwdXJlIHN1YnN0YW5jZSEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdVbmtub3duIFNhbXBsZSAjMicsXG4gICAgbWFzc0c6IDE1LFxuICAgIHZvbHVtZUNtMzogMjAsXG4gICAgY29sb3I6ICdUYW4gLyBCcm93bicsXG4gICAgbWVsdGluZ1BvaW50QzogMzAwLFxuICAgIGV4cGVjdGVkRGVuc2l0eTogMC43NSxcbiAgICBleHBlY3RlZFN1YnN0YW5jZTogJ09hayBXb29kJyxcbiAgICBmbG9hdHM6IHRydWUsXG4gICAgcHJvbXB0OlxuICAgICAgJ0NhbGN1bGF0ZSBEID0gbSAvIFYgZm9yIHRoaXMgbGlnaHRlciBzYW1wbGUsIHByZWRpY3QgZmxvYXQgb3Igc2luaywgYW5kIGlkZW50aWZ5IGl0IGZyb20gdGhlIFByb3BlcnR5IFRhYmxlIScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ1Vua25vd24gU2FtcGxlICMzJyxcbiAgICBtYXNzRzogODkuNixcbiAgICB2b2x1bWVDbTM6IDEwLFxuICAgIGNvbG9yOiAnUmVkZGlzaC1vcmFuZ2UnLFxuICAgIG1lbHRpbmdQb2ludEM6IDEwODUsXG4gICAgZXhwZWN0ZWREZW5zaXR5OiA4Ljk2LFxuICAgIGV4cGVjdGVkU3Vic3RhbmNlOiAnQ29wcGVyJyxcbiAgICBmbG9hdHM6IGZhbHNlLFxuICAgIHByb21wdDpcbiAgICAgICdUaGlzIHJlZGRpc2gtb3JhbmdlIG1ldGFsIGNvbmR1Y3RzIGVsZWN0cmljaXR5IHN1cGVyYmx5IGZvciBsYWIgd2lyaW5nLiBDYWxjdWxhdGUgaXRzIGRlbnNpdHkgYW5kIGlkZW50aWZ5IHRoZSBwdXJlIHN1YnN0YW5jZSEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50U3RhdGlvbjQoXG4gIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsXG4gIGNiOiBTdGF0aW9uQ2FsbGJhY2tzXG4pOiBTdGF0aW9uQ2xlYW51cCB7XG4gIGxldCBjYXNlSWR4ID0gMDtcbiAgbGV0IGRlc3Ryb3llZCA9IGZhbHNlO1xuXG4gIGZ1bmN0aW9uIHJlbmRlcigpOiB2b2lkIHtcbiAgICBpZiAoZGVzdHJveWVkKSByZXR1cm47XG4gICAgY29uc3QgYyA9IENBU0VTW2Nhc2VJZHhdO1xuICAgIGNvbnN0IHN1YnN0YW5jZUNob2ljZXMgPSBbJ09hayBXb29kJywgJ0ljZSAoU29saWQgV2F0ZXIpJywgJ0FsdW1pbnVtJywgJ0lyb24nLCAnQ29wcGVyJywgJ0dvbGQnXTtcblxuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW0tc3RhdGlvbi1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdGVwLWJhclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbCBtbS1waWxsLWFtYmVyXCI+Q2FzZSAke2Nhc2VJZHggKyAxfS8ke0NBU0VTLmxlbmd0aH06ICR7Yy50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsIG1tLXBpbGwtdGVhbFwiPkZvcm11bGE6IEQgPSBtIC8gVjwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGxcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjYi5hY3RpdmVUZWFtQ29sb3IoKX07Y29sb3I6I2ZmZlwiPiR7Y2IuYWN0aXZlVGVhbU5hbWUoKX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cIm1tLWluc3RydWN0aW9uXCI+JHtjLnByb21wdH08L3A+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInM0LWdyaWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiczQtbGVmdFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM0LWRhdGEtYm94XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzNC1zdGF0XCI+PHNwYW4+TWFzcyAobSk8L3NwYW4+PHN0cm9uZz4ke2MubWFzc0d9IGc8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM0LXN0YXRcIj48c3Bhbj5Wb2x1bWUgKFYpPC9zcGFuPjxzdHJvbmc+JHtjLnZvbHVtZUNtM30gY21cdTAwQjM8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM0LXN0YXRcIj48c3Bhbj5Db2xvcjwvc3Bhbj48c3Ryb25nPiR7Yy5jb2xvcn08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM0LXN0YXRcIj48c3Bhbj5NZWx0aW5nIFB0PC9zcGFuPjxzdHJvbmc+JHtjLm1lbHRpbmdQb2ludEN9XHUwMEIwQzwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8Y2FudmFzIGlkPVwiczQtdGFua1wiIHdpZHRoPVwiMjQwXCIgaGVpZ2h0PVwiMTQ1XCI+PC9jYW52YXM+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiczQtcmlnaHRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzNC1mb3JtLXJvd1wiPlxuICAgICAgICAgICAgICA8bGFiZWwgZm9yPVwiczQtZGVuc2l0eS1pbnB1dFwiPjEuIERlbnNpdHkgKGcvY21cdTAwQjMpOjwvbGFiZWw+XG4gICAgICAgICAgICAgIDxpbnB1dCBpZD1cInM0LWRlbnNpdHktaW5wdXRcIiB0eXBlPVwibnVtYmVyXCIgc3RlcD1cIjAuMDFcIiBwbGFjZWhvbGRlcj1cImUuZy4gMi43XCIgY2xhc3M9XCJtbS1pbnB1dFwiIC8+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM0LWZvcm0tcm93XCI+XG4gICAgICAgICAgICAgIDxsYWJlbD4yLiBJbiBXYXRlciAoMS4wIGcvY21cdTAwQjMpOjwvbGFiZWw+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzNC10b2dnbGUtZ3JvdXBcIj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWNoaXBcIiBkYXRhLWJ1b3k9XCJmbG9hdFwiPlx1RDgzQ1x1REYwQSBGbG9hdHMgKEQgJmx0OyAxLjApPC9idXR0b24+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtbS1jaGlwXCIgZGF0YS1idW95PVwic2lua1wiPlx1MjY5MyBTaW5rcyAoRCAmZ3Q7IDEuMCk8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM0LWZvcm0tcm93XCI+XG4gICAgICAgICAgICAgIDxsYWJlbCBmb3I9XCJzNC1zdWItc2VsZWN0XCI+My4gUHVyZSBTdWJzdGFuY2UgSUQ6PC9sYWJlbD5cbiAgICAgICAgICAgICAgPHNlbGVjdCBpZD1cInM0LXN1Yi1zZWxlY3RcIiBjbGFzcz1cIm1tLWlucHV0XCI+XG4gICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlwiPi0tIFNlbGVjdCBmcm9tIFByb3BlcnR5IFRhYmxlIC0tPC9vcHRpb24+XG4gICAgICAgICAgICAgICAgJHtzdWJzdGFuY2VDaG9pY2VzLm1hcCgocykgPT4gYDxvcHRpb24gdmFsdWU9XCIke3N9XCI+JHtzfTwvb3B0aW9uPmApLmpvaW4oJycpfVxuICAgICAgICAgICAgICA8L3NlbGVjdD5cbiAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiczQtYWN0aW9uc1wiPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWJ0biBtbS1idG4tcHJpbWFyeVwiIGlkPVwiczQtc3VibWl0XCI+VmVyaWZ5IEFuYWx5c2lzIFx1MjcxMzwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWJ0biBtbS1idG4tc2Vjb25kYXJ5XCIgaWQ9XCJzNC1vcGVuLXRhYmxlXCI+XHVEODNEXHVEQ0YxIE9wZW4gUHJvcGVydHkgVGFibGU8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLWZlZWRiYWNrXCIgaWQ9XCJzNC1mZWVkYmFja1wiPlVzZSBEID0gbSAvIFYgYW5kIGNoZWNrIHRoZSBSZWZlcmVuY2UgUHJvcGVydHkgVGFibGUgYmVsb3cgb3IgaW4geW91ciBUYWJsZXQhPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzNC1taW5pLXRhYmxlXCI+XG4gICAgICAgICAgPHRhYmxlPlxuICAgICAgICAgICAgPHRoZWFkPlxuICAgICAgICAgICAgICA8dHI+PHRoPlN1YnN0YW5jZTwvdGg+PHRoPkRlbnNpdHkgKGcvY21cdTAwQjMpPC90aD48dGg+Q29sb3I8L3RoPjx0aD5NZWx0aW5nIFB0PC90aD48L3RyPlxuICAgICAgICAgICAgPC90aGVhZD5cbiAgICAgICAgICAgIDx0Ym9keT5cbiAgICAgICAgICAgICAgJHtTVUJTVEFOQ0VfVEFCTEUuZmlsdGVyKChzKSA9PiBzdWJzdGFuY2VDaG9pY2VzLmluY2x1ZGVzKHMubmFtZSkpXG4gICAgICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgICAgIChzKSA9PiBgXG4gICAgICAgICAgICAgICAgPHRyPlxuICAgICAgICAgICAgICAgICAgPHRkPjxzdHJvbmc+JHtzLm5hbWV9PC9zdHJvbmc+PC90ZD5cbiAgICAgICAgICAgICAgICAgIDx0ZD4ke3MuZGVuc2l0eX08L3RkPlxuICAgICAgICAgICAgICAgICAgPHRkPiR7cy5jb2xvcn08L3RkPlxuICAgICAgICAgICAgICAgICAgPHRkPiR7cy5tZWx0aW5nUG9pbnRDfVx1MDBCMEM8L3RkPlxuICAgICAgICAgICAgICAgIDwvdHI+XG4gICAgICAgICAgICAgIGBcbiAgICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICAgICAgPC90Ym9keT5cbiAgICAgICAgICA8L3RhYmxlPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCB0YW5rQ2FudmFzID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3I8SFRNTENhbnZhc0VsZW1lbnQ+KCcjczQtdGFuaycpITtcbiAgICBkcmF3VGFuayh0YW5rQ2FudmFzLCBudWxsLCBjLmNvbG9yKTtcblxuICAgIGxldCBjaG9zZW5CdW95OiAnZmxvYXQnIHwgJ3NpbmsnIHwgbnVsbCA9IG51bGw7XG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW0tY2hpcCcpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbCgnLm1tLWNoaXAnKS5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWFjdGl2ZScpKTtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWFjdGl2ZScpO1xuICAgICAgICBjaG9zZW5CdW95ID0gYnRuLmRhdGFzZXQuYnVveSBhcyAnZmxvYXQnIHwgJ3NpbmsnO1xuICAgICAgICBkcmF3VGFuayh0YW5rQ2FudmFzLCBjaG9zZW5CdW95ID09PSAnZmxvYXQnLCBjLmNvbG9yKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzNC1vcGVuLXRhYmxlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY2Iub3BlblRhYmxldCgndGFibGUnKTtcbiAgICB9KTtcblxuICAgIGxldCBsb2NrZWQgPSBmYWxzZTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvcignI3M0LXN1Ym1pdCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAobG9ja2VkKSByZXR1cm47XG4gICAgICBjb25zdCBkSW5wdXQgPSBjb250YWluZXIucXVlcnlTZWxlY3RvcjxIVE1MSW5wdXRFbGVtZW50PignI3M0LWRlbnNpdHktaW5wdXQnKSE7XG4gICAgICBjb25zdCBzU2VsZWN0ID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3I8SFRNTFNlbGVjdEVsZW1lbnQ+KCcjczQtc3ViLXNlbGVjdCcpITtcbiAgICAgIGNvbnN0IGZiID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzNC1mZWVkYmFjaycpITtcblxuICAgICAgY29uc3QgdmFsID0gcGFyc2VGbG9hdChkSW5wdXQudmFsdWUpO1xuICAgICAgY29uc3QgZGVuc2l0eU9rID0gIWlzTmFOKHZhbCkgJiYgTWF0aC5hYnModmFsIC0gYy5leHBlY3RlZERlbnNpdHkpIDwgMC4wODtcbiAgICAgIGNvbnN0IGJ1b3lPayA9IGNob3NlbkJ1b3kgPT09IChjLmZsb2F0cyA/ICdmbG9hdCcgOiAnc2luaycpO1xuICAgICAgY29uc3Qgc3ViT2sgPSBzU2VsZWN0LnZhbHVlID09PSBjLmV4cGVjdGVkU3Vic3RhbmNlO1xuXG4gICAgICBpZiAoZGVuc2l0eU9rICYmIGJ1b3lPayAmJiBzdWJPaykge1xuICAgICAgICBsb2NrZWQgPSB0cnVlO1xuICAgICAgICBkcmF3VGFuayh0YW5rQ2FudmFzLCBjLmZsb2F0cywgYy5jb2xvcik7XG4gICAgICAgIGNvbnN0IG1zZyA9IGBWZXJpZmllZCEgRCA9ICR7Yy5tYXNzR30gLyAke2Mudm9sdW1lQ20zfSA9ICR7Yy5leHBlY3RlZERlbnNpdHl9IGcvY21cdTAwQjMgXHUyMTkyICR7Yy5leHBlY3RlZFN1YnN0YW5jZX0gKCR7XG4gICAgICAgICAgYy5mbG9hdHMgPyAnRmxvYXRzJyA6ICdTaW5rcydcbiAgICAgICAgfSBpbiB3YXRlcikhYDtcbiAgICAgICAgZmIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1zdWNjZXNzJztcbiAgICAgICAgY29uc3QgYnRuID0gZS5jdXJyZW50VGFyZ2V0IGFzIEhUTUxFbGVtZW50O1xuICAgICAgICBjb25zdCByZWN0ID0gYnRuLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjYi5hd2FyZFBvaW50cygxNjAsIG1zZywgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wKTtcbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgaWYgKGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgICAgICAgIGNhc2VJZHgrKztcbiAgICAgICAgICBpZiAoY2FzZUlkeCA+PSBDQVNFUy5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNiLm9uQ29tcGxldGUoNCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNiLm5leHRUdXJuKCk7XG4gICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sIDEwNTApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgaGludHM6IHN0cmluZ1tdID0gW107XG4gICAgICAgIGlmICghZGVuc2l0eU9rKSBoaW50cy5wdXNoKGBDaGVjayBEID0gJHtjLm1hc3NHfSBcdTAwRjcgJHtjLnZvbHVtZUNtM31gKTtcbiAgICAgICAgaWYgKCFidW95T2spIGhpbnRzLnB1c2goJ0NoZWNrIGZsb2F0IChEIDwgMS4wKSB2cy4gc2luayAoRCA+IDEuMCknKTtcbiAgICAgICAgaWYgKCFzdWJPaykgaGludHMucHVzaCgnTWF0Y2ggZGVuc2l0eSAmIGNvbG9yIGluIHRoZSBQcm9wZXJ0eSBUYWJsZScpO1xuICAgICAgICBmYi50ZXh0Q29udGVudCA9IGBBbG1vc3QhICR7aGludHMuam9pbignIFx1MjAyMiAnKX0uYDtcbiAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLWVycm9yJztcbiAgICAgICAgY2IucmVjb3JkTWlzcygnUmVjaGVjayB5b3VyIGRlbnNpdHkgY2FsY3VsYXRpb24gb3Igc3Vic3RhbmNlIElEIScpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gZHJhd1RhbmsoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgZmxvYXRzOiBib29sZWFuIHwgbnVsbCwgY29sb3JIaW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSBjYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IGNhbnZhcy5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFRhbmsgYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI0Y4RkFGQyc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gV2F0ZXIgZmlsbFxuICAgIGNvbnN0IHdhdGVyWSA9IDUyO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuNDUpJztcbiAgICBjdHguZmlsbFJlY3QoMTYsIHdhdGVyWSwgdyAtIDMyLCBoIC0gd2F0ZXJZIC0gMTQpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDI4NEM3JztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDE2LCB3YXRlclkpO1xuICAgIGN0eC5saW5lVG8odyAtIDE2LCB3YXRlclkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNhbXBsZSBibG9ja1xuICAgIGNvbnN0IGJsb2NrQ29sb3IgPSBjb2xvckhpbnQuaW5jbHVkZXMoJ1JlZCcpXG4gICAgICA/ICcjRUE1ODBDJ1xuICAgICAgOiBjb2xvckhpbnQuaW5jbHVkZXMoJ1RhbicpXG4gICAgICA/ICcjQjQ1MzA5J1xuICAgICAgOiAnIzk0QTNCOCc7XG4gICAgY29uc3QgYnkgPSBmbG9hdHMgPT09IG51bGwgPyA3MiA6IGZsb2F0cyA/IHdhdGVyWSAtIDEwIDogaCAtIDQ2O1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IGJsb2NrQ29sb3I7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQjI1NEInO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHcgLyAyIC0gMjQsIGJ5LCA0OCwgMzAsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVGFuayBvdXRsaW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxQjI1NEInO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGN0eC5zdHJva2VSZWN0KDE2LCAxNCwgdyAtIDMyLCBoIC0gMjgpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMUIyNTRCJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KCdXYXRlcjogMS4wIGcvY21cdTAwQjMnLCB3IC8gMiwgMjkpO1xuICB9XG5cbiAgcmVuZGVyKCk7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGVzdHJveWVkID0gdHJ1ZTtcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFN0YXRpb25DYWxsYmFja3MsIFN0YXRpb25DbGVhbnVwIH0gZnJvbSAnLi90eXBlcyc7XG5cbnR5cGUgSGF6YXJkQ2F0ZWdvcnkgPSAncGh5c19wcm9wJyB8ICdjaGVtX3Byb3AnIHwgJ3BoeXNfY2hhbmdlJyB8ICdjaGVtX2NoYW5nZSc7XG5cbmludGVyZmFjZSBIYXphcmRDYXJkIHtcbiAgdGl0bGU6IHN0cmluZztcbiAgZGV0YWlsOiBzdHJpbmc7XG4gIGNhdGVnb3J5OiBIYXphcmRDYXRlZ29yeTtcbiAgcmVhc29uOiBzdHJpbmc7XG59XG5cbmNvbnN0IEhBWkFSRF9DQVJEUzogSGF6YXJkQ2FyZFtdID0gW1xuICB7XG4gICAgdGl0bGU6ICdCZWZvcmUvQWZ0ZXIgQmVha2VyIExvZycsXG4gICAgZGV0YWlsOlxuICAgICAgJ0JlZm9yZTogQ2xlYXIgbGlxdWlkICgyMlx1MDBCMEMpICsgd2hpdGUgcG93ZGVyLiBBZnRlcjogWWVsbG93IHNvbGlkIHByZWNpcGl0YXRlIGZvcm1zLCBidWJibGVzIHJpc2UsIHRlbXAganVtcHMgdG8gMzVcdTAwQjBDLicsXG4gICAgY2F0ZWdvcnk6ICdjaGVtX2NoYW5nZScsXG4gICAgcmVhc29uOiAnR2FzIGJ1YmJsZXMsIHVuZXhwZWN0ZWQgY29sb3IvcHJlY2lwaXRhdGUsIGFuZCB0ZW1wZXJhdHVyZSBzaGlmdCBwcm92ZSBhIENoZW1pY2FsIENoYW5nZSEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdJY2UgQ3ViZSBNZWx0aW5nIG9uIENvdW50ZXInLFxuICAgIGRldGFpbDogJ1NvbGlkIEhcdTIwODJPIGFic29yYnMgSGVhdCBhbmQgdHVybnMgaW50byBsaXF1aWQgSFx1MjA4Mk8gYXQgMFx1MDBCMEMuIFRvdGFsIG1hc3MgaW4gdGhlIHNlYWxlZCBjdXAgc3RheXMgNTAgZy4nLFxuICAgIGNhdGVnb3J5OiAncGh5c19jaGFuZ2UnLFxuICAgIHJlYXNvbjogJ0V2ZXJ5IFBoYXNlIENoYW5nZSBpcyBhIFBoeXNpY2FsIENoYW5nZVx1MjAxNHRoZSBzdWJzdGFuY2UgaXMgc3RpbGwgSFx1MjA4Mk8hJyxcbiAgfSxcbiAge1xuICAgIHRpdGxlOiAnRmxhbW1hYmxlIEV0aGFub2wgV2FybmluZycsXG4gICAgZGV0YWlsOiAnTGFiZWwgcmVhZHM6IFwiSWduaXRlcyBlYXNpbHkgaW4gdGhlIHByZXNlbmNlIG9mIG94eWdlbiBhbmQgYW4gb3BlbiBmbGFtZS5cIicsXG4gICAgY2F0ZWdvcnk6ICdjaGVtX3Byb3AnLFxuICAgIHJlYXNvbjogJ0ZsYW1tYWJpbGl0eSBkZXNjcmliZXMgaG93IGEgc3Vic3RhbmNlIHJlYWN0cyB0byBmb3JtIG5ldyBzdWJzdGFuY2VzXHUyMDE0YSBDaGVtaWNhbCBQcm9wZXJ0eSEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdDb3BwZXIgRGVuc2l0eSAmIE1lbHRpbmcgUG9pbnQnLFxuICAgIGRldGFpbDogJ1NhbXBsZSBtZWFzdXJlcyA4Ljk2IGcvY21cdTAwQjMsIHJlZGRpc2gtb3JhbmdlIGx1c3RlciwgYW5kIG1lbHRzIGF0IDEwODVcdTAwQjBDLicsXG4gICAgY2F0ZWdvcnk6ICdwaHlzX3Byb3AnLFxuICAgIHJlYXNvbjogJ0RlbnNpdHksIGNvbG9yLCBhbmQgbWVsdGluZyBwb2ludCBhcmUgUGh5c2ljYWwgUHJvcGVydGllcyBvYnNlcnZlZCB3aXRob3V0IGNoYW5naW5nIGlkZW50aXR5IScsXG4gIH0sXG4gIHtcbiAgICB0aXRsZTogJ0lyb24gTmFpbCBSdXN0aW5nIGluIFdhdGVyJyxcbiAgICBkZXRhaWw6ICdTaWx2ZXItZ3JheSBpcm9uIHJlYWN0cyB3aXRoIG94eWdlbiBvdmVyIDMgZGF5cyB0byBmb3JtIGZsYWt5IHJlZGRpc2gtYnJvd24gaXJvbiBveGlkZS4nLFxuICAgIGNhdGVnb3J5OiAnY2hlbV9jaGFuZ2UnLFxuICAgIHJlYXNvbjogJ1J1c3RpbmcgY3JlYXRlcyBhIGJyYW5kLW5ldyBzdWJzdGFuY2UgKGlyb24gb3hpZGUpXHUyMDE0YSBjbGFzc2ljIENoZW1pY2FsIENoYW5nZSEnLFxuICB9LFxuICB7XG4gICAgdGl0bGU6ICdDcnVzaGluZyBTYWx0ICYgRGlzc29sdmluZyBpbiBXYXRlcicsXG4gICAgZGV0YWlsOiAnQ29hcnNlIHNhbHQgY3J5c3RhbHMgYXJlIGdyb3VuZCBpbnRvIHBvd2RlciBhbmQgc3RpcnJlZCBpbnRvIHdhcm0gd2F0ZXIgdW50aWwgY2xlYXIuJyxcbiAgICBjYXRlZ29yeTogJ3BoeXNfY2hhbmdlJyxcbiAgICByZWFzb246ICdHcmluZGluZyBhbmQgZGlzc29sdmluZyBjaGFuZ2UgYXBwZWFyYW5jZSB3aXRob3V0IGZvcm1pbmcgYSBuZXcgc3Vic3RhbmNlXHUyMDE0YSBQaHlzaWNhbCBDaGFuZ2UhJyxcbiAgfSxcbl07XG5cbmNvbnN0IEJJTlM6IEFycmF5PHsgaWQ6IEhhemFyZENhdGVnb3J5OyBsYWJlbDogc3RyaW5nOyBjb2xvcjogc3RyaW5nOyBpY29uOiBzdHJpbmcgfT4gPSBbXG4gIHsgaWQ6ICdwaHlzX3Byb3AnLCBsYWJlbDogJ1BoeXNpY2FsIFByb3BlcnR5JywgY29sb3I6ICcjMDI4NEM3JywgaWNvbjogJ1x1RDgzRFx1RENDRicgfSxcbiAgeyBpZDogJ2NoZW1fcHJvcCcsIGxhYmVsOiAnQ2hlbWljYWwgUHJvcGVydHknLCBjb2xvcjogJyM5MzMzRUEnLCBpY29uOiAnXHVEODNEXHVERDI1JyB9LFxuICB7IGlkOiAncGh5c19jaGFuZ2UnLCBsYWJlbDogJ1BoeXNpY2FsIENoYW5nZScsIGNvbG9yOiAnIzEwQjk4MScsIGljb246ICdcdUQ4M0VcdUREQ0EnIH0sXG4gIHsgaWQ6ICdjaGVtX2NoYW5nZScsIGxhYmVsOiAnQ2hlbWljYWwgQ2hhbmdlJywgY29sb3I6ICcjRTExRDQ4JywgaWNvbjogJ1x1RDgzRFx1RENBNScgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudFN0YXRpb241KFxuICBjb250YWluZXI6IEhUTUxFbGVtZW50LFxuICBjYjogU3RhdGlvbkNhbGxiYWNrc1xuKTogU3RhdGlvbkNsZWFudXAge1xuICBsZXQgaWR4ID0gMDtcbiAgbGV0IHRpbWVMZWZ0ID0gNDUgKyBjYi5nZXRHb2dnbGVzQm9udXNTZWMoKTtcbiAgbGV0IGRlc3Ryb3llZCA9IGZhbHNlO1xuICBsZXQgdGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGZ1bmN0aW9uIHJlbmRlcigpOiB2b2lkIHtcbiAgICBpZiAoZGVzdHJveWVkKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IEhBWkFSRF9DQVJEU1tpZHhdO1xuICAgIGNvbnN0IGJvbnVzVGFnID1cbiAgICAgIGNiLmdldEdvZ2dsZXNCb251c1NlYygpID4gMFxuICAgICAgICA/IGA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC10ZWFsXCI+XHVEODNFXHVERDdEIEdvZ2dsZXMgKyR7Y2IuZ2V0R29nZ2xlc0JvbnVzU2VjKCl9czwvc3Bhbj5gXG4gICAgICAgIDogJyc7XG5cbiAgICBjb250YWluZXIuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm1tLXN0YXRpb24tYm9keVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW0tc3RlcC1iYXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC1ncmVlblwiPkhhemFyZCBDbGVhbnVwICR7aWR4ICsgMX0vJHtIQVpBUkRfQ0FSRFMubGVuZ3RofTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC13YXJuXCIgaWQ9XCJzNS10aW1lclwiPlx1MjNGMSAke3RpbWVMZWZ0fXM8L3NwYW4+XG4gICAgICAgICAgJHtib251c1RhZ31cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGxcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjYi5hY3RpdmVUZWFtQ29sb3IoKX07Y29sb3I6I2ZmZlwiPiR7Y2IuYWN0aXZlVGVhbU5hbWUoKX08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzNS1jYXJkLXN0YWdlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInM1LWhhemFyZC1jYXJkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiczUtY2FyZC1iYWRnZVwiPkxBQiBJTkNJREVOVCAjJHtpZHggKyAxfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM1LWNhcmQtdGl0bGVcIj4ke2NhcmQudGl0bGV9PC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cInM1LWNhcmQtZGV0YWlsXCI+JHtjYXJkLmRldGFpbH08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzNS1iaW5zXCI+XG4gICAgICAgICAgJHtCSU5TLm1hcChcbiAgICAgICAgICAgIChiKSA9PiBgXG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInM1LWJpbi1idG5cIiBkYXRhLWJpbj1cIiR7Yi5pZH1cIiBzdHlsZT1cIi0tYmluLWNvbG9yOiR7Yi5jb2xvcn1cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzNS1iaW4taWNvblwiPiR7Yi5pY29ufTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzNS1iaW4tbGFiZWxcIj4ke2IubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgYFxuICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1mZWVkYmFja1wiIGlkPVwiczUtZmVlZGJhY2tcIj5SYXBpZGx5IHNvcnQgdGhpcyBjYXJkIGludG8gdGhlIHJpZ2h0IGNsZWFudXAgYmluITwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIGxldCBsb2NrZWQgPSBmYWxzZTtcbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zNS1iaW4tYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChsb2NrZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgcGljayA9IGJ0bi5kYXRhc2V0LmJpbiBhcyBIYXphcmRDYXRlZ29yeTtcbiAgICAgICAgY29uc3QgcmVjdCA9IGJ0bi5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgY29uc3QgZmIgPSBjb250YWluZXIucXVlcnlTZWxlY3RvcignI3M1LWZlZWRiYWNrJykhO1xuICAgICAgICBpZiAocGljayA9PT0gY2FyZC5jYXRlZ29yeSkge1xuICAgICAgICAgIGxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWNvcnJlY3QnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9IGNhcmQucmVhc29uO1xuICAgICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1zdWNjZXNzJztcbiAgICAgICAgICBjb25zdCBzcGVlZEJvbnVzID0gdGltZUxlZnQgPiAyMCA/IDMwIDogMDtcbiAgICAgICAgICBjYi5hd2FyZFBvaW50cygxMTAgKyBzcGVlZEJvbnVzLCBjYXJkLnJlYXNvbiwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wKTtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgICAgIGlkeCsrO1xuICAgICAgICAgICAgaWYgKGlkeCA+PSBIQVpBUkRfQ0FSRFMubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIGlmICh0aW1lcikgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gICAgICAgICAgICAgIGNiLm9uQ29tcGxldGUoNSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBjYi5uZXh0VHVybigpO1xuICAgICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LCA4NTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdpcy13cm9uZycpO1xuICAgICAgICAgIGZiLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgICdOb3QgdGhhdCBiaW4hIEFzazogRG9lcyBpdCBkZXNjcmliZSBhIHRyYWl0IChQcm9wZXJ0eSkgb3IgYW4gZXZlbnQgKENoYW5nZSk/IERvZXMgYSBORVcgc3Vic3RhbmNlIGZvcm0gKENoZW1pY2FsKT8nO1xuICAgICAgICAgIGZiLmNsYXNzTmFtZSA9ICdtbS1mZWVkYmFjayBpcy1lcnJvcic7XG4gICAgICAgICAgY2IucmVjb3JkTWlzcygnVHJ5IGEgZGlmZmVyZW50IGNsYXNzaWZpY2F0aW9uIGJpbiEnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICB0aW1lciA9IHdpbmRvdy5zZXRJbnRlcnZhbCgoKSA9PiB7XG4gICAgaWYgKGRlc3Ryb3llZCkgcmV0dXJuO1xuICAgIGlmICh0aW1lTGVmdCA+IDApIHtcbiAgICAgIHRpbWVMZWZ0LS07XG4gICAgICBjb25zdCBlbCA9IGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yKCcjczUtdGltZXInKTtcbiAgICAgIGlmIChlbCkgZWwudGV4dENvbnRlbnQgPSBgXHUyM0YxICR7dGltZUxlZnR9c2A7XG4gICAgICBpZiAodGltZUxlZnQgPD0gNSAmJiB0aW1lTGVmdCA+IDApIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgICB9XG4gIH0sIDEwMDApO1xuXG4gIHJlbmRlcigpO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGRlc3Ryb3llZCA9IHRydWU7XG4gICAgaWYgKHRpbWVyKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBTdGF0aW9uQ2FsbGJhY2tzLCBTdGF0aW9uQ2xlYW51cCB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgS2luZXRpY1F1ZXN0aW9uIHtcbiAgc2NlbmFyaW86IHN0cmluZztcbiAgdGVtcE1vZGU6ICdoZWF0aW5nJyB8ICdjb29saW5nJyB8ICdjb2xkcGFjaycgfCAnaGVhdGZsb3cnO1xuICBwcm9tcHQ6IHN0cmluZztcbiAgY2hvaWNlczogc3RyaW5nW107XG4gIGNvcnJlY3Q6IG51bWJlcjtcbiAgZXhwbGFuYXRpb246IHN0cmluZztcbn1cblxuY29uc3QgUVVFU1RJT05TOiBLaW5ldGljUXVlc3Rpb25bXSA9IFtcbiAge1xuICAgIHNjZW5hcmlvOiAnU3RlYW0gY29uZGVuc2luZyBpbnRvIGxpcXVpZCBkcm9wbGV0cyBvbiBhIGNvbGQgbWlycm9yJyxcbiAgICB0ZW1wTW9kZTogJ2Nvb2xpbmcnLFxuICAgIHByb21wdDpcbiAgICAgICdEdXJpbmcgQ29uZGVuc2F0aW9uIChHYXMgXHUyMTkyIExpcXVpZCksIGlzIHRoZXJtYWwgZW5lcmd5IChIZWF0KSBBRERFRCBvciBSRU1PVkVELCBhbmQgaXMgaXQgRW5kb3RoZXJtaWMgb3IgRXhvdGhlcm1pYz8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdIZWF0IGlzIEFEREVEIChFbmRvdGhlcm1pYyk7IHBhcnRpY2xlcyBzcGVlZCB1cC4nLFxuICAgICAgJ0hlYXQgaXMgUkVNT1ZFRCAoRXhvdGhlcm1pYyk7IHBhcnRpY2xlcyBzbG93IGRvd24gYW5kIG1vdmUgY2xvc2VyIHRvZ2V0aGVyLicsXG4gICAgICAnTm8gSGVhdCBjaGFuZ2VzOyBvbmx5IG1hc3MgZGVjcmVhc2VzLicsXG4gICAgICAnSGVhdCBpcyBBRERFRCAoRXhvdGhlcm1pYyk7IHBhcnRpY2xlcyBmcmVlemUgaW5zdGFudGx5LicsXG4gICAgXSxcbiAgICBjb3JyZWN0OiAxLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ0NvcnJlY3QhIENvbmRlbnNhdGlvbiByZWxlYXNlcyBIZWF0IHRvIHRoZSBzdXJyb3VuZGluZ3MgKEV4b3RoZXJtaWMpLCBzbG93aW5nIGdhcyBwYXJ0aWNsZXMgc28gdGhleSBmb3JtIGEgbGlxdWlkLicsXG4gIH0sXG4gIHtcbiAgICBzY2VuYXJpbzogJ0NoZW1pY2FsIEluc3RhbnQgQ29sZCBQYWNrIGFjdGl2YXRlZCBmb3IgYSBzcG9ydHMgaW5qdXJ5JyxcbiAgICB0ZW1wTW9kZTogJ2NvbGRwYWNrJyxcbiAgICBwcm9tcHQ6XG4gICAgICAnV2hlbiB5b3Ugc3F1ZWV6ZSBhbiBpbnN0YW50IGNvbGQgcGFjaywgaXQgZmVlbHMgZnJlZXppbmcgY29sZCB0byB5b3VyIHNraW4uIFdoYXQga2luZCBvZiB0aGVybWFsIGVuZXJneSBkZXZpY2UgaXMgdGhpcz8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdFbmRvdGhlcm1pYyBcdTIwMTQgaXQgYWJzb3JicyBIZWF0IGZyb20geW91ciBza2luIGFuZCBzdXJyb3VuZGluZ3MuJyxcbiAgICAgICdFeG90aGVybWljIFx1MjAxNCBpdCByZWxlYXNlcyBIZWF0IGludG8geW91ciBza2luLicsXG4gICAgICAnQSBQaHlzaWNhbCBQcm9wZXJ0eSB3aXRoIHplcm8ga2luZXRpYyBlbmVyZ3kuJyxcbiAgICAgICdBIGRldmljZSB0aGF0IGRlc3Ryb3lzIG1hdHRlciB0byBjb29sIGRvd24uJyxcbiAgICBdLFxuICAgIGNvcnJlY3Q6IDAsXG4gICAgZXhwbGFuYXRpb246XG4gICAgICAnU3BvdCBvbiEgQW4gaW5zdGFudCBjb2xkIHBhY2sgaXMgRW5kb3RoZXJtaWNcdTIwMTRpdCBhYnNvcmJzIEhlYXQgZnJvbSB5b3VyIHNraW4sIG1ha2luZyB5b3VyIHNraW4gZmVlbCBjb2xkLicsXG4gIH0sXG4gIHtcbiAgICBzY2VuYXJpbzogJ0hlYXRpbmcgYSBiZWFrZXIgb2Ygd2F0ZXIgZnJvbSAyMFx1MDBCMEMgKDI5MyBLKSB0byA4MFx1MDBCMEMgKDM1MyBLKScsXG4gICAgdGVtcE1vZGU6ICdoZWF0aW5nJyxcbiAgICBwcm9tcHQ6XG4gICAgICAnVXNpbmcgS2luZXRpYyBUaGVvcnksIGhvdyBkb2VzIHJhaXNpbmcgdGhlIFRlbXBlcmF0dXJlIGZyb20gMjBcdTAwQjBDIHRvIDgwXHUwMEIwQyBhZmZlY3QgdGhlIHdhdGVyIG1vbGVjdWxlcz8nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdNb2xlY3VsZXMgdmlicmF0ZSBpbiBmaXhlZCBwb3NpdGlvbnMgYW5kIHN0b3AgY29sbGlkaW5nLicsXG4gICAgICAnQXZlcmFnZSBraW5ldGljIGVuZXJneSBpbmNyZWFzZXMsIHNvIG1vbGVjdWxlcyBtb3ZlIGZhc3RlciBhbmQgY29sbGlkZSBtb3JlIGZvcmNlZnVsbHkuJyxcbiAgICAgICdNb2xlY3VsZXMgc2hyaW5rIGluIG1hc3MgYW5kIGxvc2UgdGhlcm1hbCBlbmVyZ3kuJyxcbiAgICAgICdXYXRlciB1bmRlcmdvZXMgYSBDaGVtaWNhbCBDaGFuZ2UgaW50byBveHlnZW4gZ2FzLicsXG4gICAgXSxcbiAgICBjb3JyZWN0OiAxLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ1llcyEgSGlnaGVyIFRlbXBlcmF0dXJlIGRpcmVjdGx5IG1lYW5zIGhpZ2hlciBhdmVyYWdlIGtpbmV0aWMgZW5lcmd5XHUyMDE0bW9sZWN1bGVzIHppcCBhcm91bmQgZmFzdGVyIScsXG4gIH0sXG4gIHtcbiAgICBzY2VuYXJpbzogJ0Egd2FybSBtdWcgb2YgY29jb2EgKDcwXHUwMEIwQykgcGxhY2VkIGluIGEgY29vbCByb29tICgyMFx1MDBCMEMpJyxcbiAgICB0ZW1wTW9kZTogJ2hlYXRmbG93JyxcbiAgICBwcm9tcHQ6XG4gICAgICAnV2hpY2ggd2F5IGRvZXMgSGVhdCAodGhlcm1hbCBlbmVyZ3kpIGZsb3cgYmV0d2VlbiB0aGUgd2FybSBjb2NvYSBhbmQgdGhlIGNvb2xlciBjbGFzc3Jvb20gYWlyPycsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ0NvbGQgZmxvd3MgZnJvbSB0aGUgcm9vbSBpbnRvIHRoZSBjb2NvYS4nLFxuICAgICAgJ0hlYXQgZmxvd3MgZnJvbSB0aGUgd2FybWVyIGNvY29hIHRvIHRoZSBjb29sZXIgYWlyIHVudGlsIGJvdGggcmVhY2ggdGhlIHNhbWUgVGVtcGVyYXR1cmUuJyxcbiAgICAgICdIZWF0IGZsb3dzIGZyb20gdGhlIGNvb2xlciBhaXIgaW50byB0aGUgd2FybWVyIGNvY29hLicsXG4gICAgICAnSGVhdCBuZXZlciBtb3ZlcyBiZXR3ZWVuIGxpcXVpZHMgYW5kIGdhc2VzLicsXG4gICAgXSxcbiAgICBjb3JyZWN0OiAxLFxuICAgIGV4cGxhbmF0aW9uOlxuICAgICAgJ05haWxlZCBpdCEgSGVhdCBBTFdBWVMgdHJhbnNmZXJzIGZyb20gd2FybWVyIG1hdHRlciB0byBjb29sZXIgbWF0dGVyIHVudGlsIHRoZXJtYWwgZXF1aWxpYnJpdW0gaXMgcmVhY2hlZC4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50U3RhdGlvbjYoXG4gIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsXG4gIGNiOiBTdGF0aW9uQ2FsbGJhY2tzXG4pOiBTdGF0aW9uQ2xlYW51cCB7XG4gIGxldCBpZHggPSAwO1xuICBsZXQgZGVzdHJveWVkID0gZmFsc2U7XG4gIGxldCByYWZJZCA9IDA7XG5cbiAgY29uc3QgcGFydGljbGVzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogMTggfSwgKF8sIGkpID0+ICh7XG4gICAgeDogMjAgKyAoaSAlIDYpICogMzYsXG4gICAgeTogMjIgKyBNYXRoLmZsb29yKGkgLyA2KSAqIDMyLFxuICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMDAsXG4gICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwMCxcbiAgfSkpO1xuXG4gIGZ1bmN0aW9uIHJlbmRlcigpOiB2b2lkIHtcbiAgICBpZiAoZGVzdHJveWVkKSByZXR1cm47XG4gICAgY29uc3QgcSA9IFFVRVNUSU9OU1tpZHhdO1xuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW0tc3RhdGlvbi1ib2R5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdGVwLWJhclwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbCBtbS1waWxsLXBpbmtcIj5LaW5ldGljIEJhdHRsZSAke2lkeCArIDF9LyR7UVVFU1RJT05TLmxlbmd0aH08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2IuYWN0aXZlVGVhbUNvbG9yKCl9O2NvbG9yOiNmZmZcIj4ke2NiLmFjdGl2ZVRlYW1OYW1lKCl9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiczYtc2ltLWJhbm5lclwiPlxuICAgICAgICAgIDxjYW52YXMgaWQ9XCJzNi1zaW0tY2FudmFzXCIgd2lkdGg9XCIyNDBcIiBoZWlnaHQ9XCIxMThcIj48L2NhbnZhcz5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiczYtc2ltLW1ldGFcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzNi1zaW0tdGFnXCI+VEhFUk1BTCBNT05JVE9SPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiczYtc2ltLXRpdGxlXCI+JHtxLnNjZW5hcmlvfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInM2LXNpbS1zdWJcIj5XYXRjaCBwYXJ0aWNsZSBraW5ldGljIGVuZXJneSAmIGhlYXQgdHJhbnNmZXIhPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1xdWVzdGlvbi1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXF1ZXN0aW9uLXRleHRcIj4ke3EucHJvbXB0fTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtbS1jaG9pY2VzXCI+XG4gICAgICAgICAgICAke3EuY2hvaWNlc1xuICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgIChjaCwgaSkgPT4gYFxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWNob2ljZS1idG5cIiBkYXRhLWlkeD1cIiR7aX1cIj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLWNob2ljZS1sZXR0ZXJcIj4ke1N0cmluZy5mcm9tQ2hhckNvZGUoNjUgKyBpKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPHNwYW4+JHtjaH08L3NwYW4+XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgYFxuICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW0tZmVlZGJhY2tcIiBpZD1cInM2LWZlZWRiYWNrXCI+QW5hbHl6ZSBwYXJ0aWNsZSBtb3Rpb24gYW5kIHRoZXJtYWwgZW5lcmd5IGRpcmVjdGlvbiE8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgbGV0IGxvY2tlZCA9IGZhbHNlO1xuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLm1tLWNob2ljZS1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKGxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBwaWNrID0gTnVtYmVyKGJ0bi5kYXRhc2V0LmlkeCk7XG4gICAgICAgIGNvbnN0IHJlY3QgPSBidG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGNvbnN0IGZiID0gY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3IoJyNzNi1mZWVkYmFjaycpITtcbiAgICAgICAgaWYgKHBpY2sgPT09IHEuY29ycmVjdCkge1xuICAgICAgICAgIGxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWNvcnJlY3QnKTtcbiAgICAgICAgICBmYi50ZXh0Q29udGVudCA9IHEuZXhwbGFuYXRpb247XG4gICAgICAgICAgZmIuY2xhc3NOYW1lID0gJ21tLWZlZWRiYWNrIGlzLXN1Y2Nlc3MnO1xuICAgICAgICAgIGNiLmF3YXJkUG9pbnRzKDEzNSwgcS5leHBsYW5hdGlvbiwgcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAvIDIsIHJlY3QudG9wKTtcbiAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICAgICAgICAgIGlkeCsrO1xuICAgICAgICAgICAgaWYgKGlkeCA+PSBRVUVTVElPTlMubGVuZ3RoKSB7XG4gICAgICAgICAgICAgIGNiLm9uQ29tcGxldGUoNik7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBjYi5uZXh0VHVybigpO1xuICAgICAgICAgICAgICByZW5kZXIoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9LCA5NTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdpcy13cm9uZycpO1xuICAgICAgICAgIGZiLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgICdDaGVjayB5b3VyIERpZ2l0YWwgUmVmZXJlbmNlIFRhYmxldDogRW5kb3RoZXJtaWMgPSBIZWF0IElOLCBFeG90aGVybWljID0gSGVhdCBPVVQhJztcbiAgICAgICAgICBmYi5jbGFzc05hbWUgPSAnbW0tZmVlZGJhY2sgaXMtZXJyb3InO1xuICAgICAgICAgIGNiLnJlY29yZE1pc3MoJ1RyeSBhZ2FpbiEnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBsZXQgbGFzdFQgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgZnVuY3Rpb24gYW5pbWF0ZShub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChkZXN0cm95ZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIChub3cgLSBsYXN0VCkgLyAxMDAwKTtcbiAgICBsYXN0VCA9IG5vdztcblxuICAgIGNvbnN0IGNhbnZhcyA9IGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yPEhUTUxDYW52YXNFbGVtZW50PignI3M2LXNpbS1jYW52YXMnKTtcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgY29uc3QgcSA9IFFVRVNUSU9OU1tpZHhdO1xuICAgICAgICBjb25zdCBzcGVlZE11bHQgPVxuICAgICAgICAgIHEudGVtcE1vZGUgPT09ICdoZWF0aW5nJ1xuICAgICAgICAgICAgPyAyLjFcbiAgICAgICAgICAgIDogcS50ZW1wTW9kZSA9PT0gJ2Nvb2xpbmcnXG4gICAgICAgICAgICA/IDAuNjVcbiAgICAgICAgICAgIDogcS50ZW1wTW9kZSA9PT0gJ2NvbGRwYWNrJ1xuICAgICAgICAgICAgPyAwLjhcbiAgICAgICAgICAgIDogMS40O1xuXG4gICAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgY2FudmFzLndpZHRoLCBjYW52YXMuaGVpZ2h0KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHEudGVtcE1vZGUgPT09ICdjb2xkcGFjaycgPyAnI0UwRjJGRScgOiAnI0ZGRjdFRCc7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBjYW52YXMud2lkdGgsIGNhbnZhcy5oZWlnaHQpO1xuXG4gICAgICAgIGZvciAoY29uc3QgcCBvZiBwYXJ0aWNsZXMpIHtcbiAgICAgICAgICBwLnggKz0gcC52eCAqIGR0ICogc3BlZWRNdWx0O1xuICAgICAgICAgIHAueSArPSBwLnZ5ICogZHQgKiBzcGVlZE11bHQ7XG4gICAgICAgICAgaWYgKHAueCA8IDEwIHx8IHAueCA+IGNhbnZhcy53aWR0aCAtIDEwKSBwLnZ4ICo9IC0xO1xuICAgICAgICAgIGlmIChwLnkgPCAxMCB8fCBwLnkgPiBjYW52YXMuaGVpZ2h0IC0gMTApIHAudnkgKj0gLTE7XG4gICAgICAgICAgcC54ID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKGNhbnZhcy53aWR0aCAtIDEwLCBwLngpKTtcbiAgICAgICAgICBwLnkgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oY2FudmFzLmhlaWdodCAtIDEwLCBwLnkpKTtcblxuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguYXJjKHAueCwgcC55LCA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICAgICAgICBxLnRlbXBNb2RlID09PSAnaGVhdGluZycgfHwgcS50ZW1wTW9kZSA9PT0gJ2hlYXRmbG93JyA/ICcjRjk3MzE2JyA6ICcjMDI4NEM3JztcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMS44O1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMUIyNTRCJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDEuNSwgMS41LCBjYW52YXMud2lkdGggLSAzLCBjYW52YXMuaGVpZ2h0IC0gMyk7XG4gICAgICB9XG4gICAgfVxuICAgIHJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xuICB9XG5cbiAgcmVuZGVyKCk7XG4gIHJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGRlc3Ryb3llZCA9IHRydWU7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUocmFmSWQpO1xuICB9O1xufVxuIiwgImltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMYWJCb2FyZFJlbmRlcmVyIH0gZnJvbSAnLi9ib2FyZCc7XG5pbXBvcnQgeyBDb25mZXR0aVN5c3RlbSB9IGZyb20gJy4vY29uZmV0dGknO1xuaW1wb3J0IHsgRk9STVVMQVMsIFNUQVRJT05TLCBTVUJTVEFOQ0VfVEFCTEUsIFRFQU1fUFJFU0VUUywgVk9DQUJVTEFSWV9URVJNUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBsb2FkU3RvcmFnZSwgc2F2ZVN0b3JhZ2UgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IG1vdW50Qm9zc1JvdW5kIH0gZnJvbSAnLi9zdGF0aW9ucy9ib3NzX3JlYWN0b3InO1xuaW1wb3J0IHsgbW91bnRTdGF0aW9uMSB9IGZyb20gJy4vc3RhdGlvbnMvc3RhdGlvbjFfc3RhdGVzJztcbmltcG9ydCB7IG1vdW50U3RhdGlvbjIgfSBmcm9tICcuL3N0YXRpb25zL3N0YXRpb24yX3BoYXNlJztcbmltcG9ydCB7IG1vdW50U3RhdGlvbjMgfSBmcm9tICcuL3N0YXRpb25zL3N0YXRpb24zX3Rvb2xzJztcbmltcG9ydCB7IG1vdW50U3RhdGlvbjQgfSBmcm9tICcuL3N0YXRpb25zL3N0YXRpb240X2RlbnNpdHknO1xuaW1wb3J0IHsgbW91bnRTdGF0aW9uNSB9IGZyb20gJy4vc3RhdGlvbnMvc3RhdGlvbjVfaGF6YXJkJztcbmltcG9ydCB7IG1vdW50U3RhdGlvbjYgfSBmcm9tICcuL3N0YXRpb25zL3N0YXRpb242X2tpbmV0aWMnO1xuaW1wb3J0IHsgU3RhdGlvbkNhbGxiYWNrcywgU3RhdGlvbkNsZWFudXAgfSBmcm9tICcuL3N0YXRpb25zL3R5cGVzJztcbmltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90LCBTY3JlZW5JZCwgVGVhbSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jbGFzcyBNYXR0ZXJNYXloZW1HYW1lIHtcbiAgcHJpdmF0ZSBib2FyZENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY29uZmV0dGlDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYm9hcmQ6IExhYkJvYXJkUmVuZGVyZXI7XG4gIHByaXZhdGUgY29uZmV0dGk6IENvbmZldHRpU3lzdGVtO1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBwcml2YXRlIHNldHVwVGVhbUNvdW50ID0gMjtcbiAgcHJpdmF0ZSBzZXR1cFRlYW1OYW1lcyA9IFRFQU1fUFJFU0VUUy5tYXAoKHQpID0+IHQubmFtZSk7XG4gIHByaXZhdGUgc2V0dXBNaW51dGVzID0gMTU7XG4gIHByaXZhdGUgdGFibGV0VGFiOiAnY2x1ZXMnIHwgJ3ZvY2FiJyB8ICd0YWJsZScgPSAnY2x1ZXMnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRvYXN0VGV4dCA9ICcnO1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuXG4gIHByaXZhdGUgYWN0aXZlU3RhdGlvbkNsZWFudXA6IFN0YXRpb25DbGVhbnVwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFJhZlRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgcHJpdmF0ZSBsYXN0SHVkU2Vjb25kID0gLTE7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5ib2FyZENhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib2FyZC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmNvbmZldHRpQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmZldHRpLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMudWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSBhcyBIVE1MRWxlbWVudDtcblxuICAgIHRoaXMuYm9hcmQgPSBuZXcgTGFiQm9hcmRSZW5kZXJlcih0aGlzLmJvYXJkQ2FudmFzKTtcbiAgICB0aGlzLmNvbmZldHRpID0gbmV3IENvbmZldHRpU3lzdGVtKHRoaXMuY29uZmV0dGlDYW52YXMpO1xuXG4gICAgdGhpcy5zdGF0ZSA9IHRoaXMuY3JlYXRlSW5pdGlhbFN0YXRlKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5leHBvc2VIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZUJlc3RTY29yZSgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluaXRpYWxTdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgdGVhbXM6IFRlYW1bXSA9IHRoaXMuYnVpbGRUZWFtcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgdGltZVJlbWFpbmluZ1NlYzogdGhpcy5zZXR1cE1pbnV0ZXMgKiA2MCxcbiAgICAgIHRvdGFsVGltZVNlYzogdGhpcy5zZXR1cE1pbnV0ZXMgKiA2MCxcbiAgICAgIGdvZ2dsZXNFcXVpcHBlZDogdHJ1ZSxcbiAgICAgIGFjdGl2ZVRlYW1JbmRleDogMCxcbiAgICAgIHRlYW1zLFxuICAgICAgY29tcGxldGVkU3RhdGlvbnM6IFtdLFxuICAgICAgdW5sb2NrZWRDbHVlczogW10sXG4gICAgICBjdXJyZW50U3RhdGlvbklkOiBudWxsLFxuICAgICAgYm9zc0NvbXBsZXRlZDogZmFsc2UsXG4gICAgICBtdXRlZDogZmFsc2UsXG4gICAgICB0YWJsZXRPcGVuOiBmYWxzZSxcbiAgICAgIHBsYXllcjogeyB4OiAwLjE4LCB5OiAwLjI3IH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUZWFtcygpOiBUZWFtW10ge1xuICAgIHJldHVybiBBcnJheS5mcm9tKHsgbGVuZ3RoOiB0aGlzLnNldHVwVGVhbUNvdW50IH0sIChfLCBpKSA9PiAoe1xuICAgICAgaWQ6IGksXG4gICAgICBuYW1lOiAodGhpcy5zZXR1cFRlYW1OYW1lc1tpXSB8fCBURUFNX1BSRVNFVFNbaV0ubmFtZSkudHJpbSgpIHx8IFRFQU1fUFJFU0VUU1tpXS5uYW1lLFxuICAgICAgY29sb3I6IFRFQU1fUFJFU0VUU1tpXS5jb2xvcixcbiAgICAgIGFjY2VudDogVEVBTV9QUkVTRVRTW2ldLmFjY2VudCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgY29ycmVjdENvdW50OiAwLFxuICAgICAgYXR0ZW1wdHNDb3VudDogMCxcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVCZXN0U2NvcmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RvcmFnZSgnbWF0dGVyX21heWhlbV9iZXN0X3Njb3JlJyk7XG4gICAgaWYgKHNhdmVkKSB7XG4gICAgICAvLyBMb2FkZWQgY2xlYW5seSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJvYXJkLnJlc2l6ZSgpO1xuICAgICAgdGhpcy5jb25mZXR0aS5yZXNpemUoKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBDYW52YXMgaG92ZXIgJiBjbGljayBmb3IgdGhlIDJEIGxhYiBib2FyZFxuICAgIHRoaXMuYm9hcmRDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAnYm9hcmQnIHx8IHRoaXMuc3RhdGUudGFibGV0T3Blbikge1xuICAgICAgICB0aGlzLmJvYXJkLnNldEhvdmVyKG51bGwpO1xuICAgICAgICB0aGlzLmJvYXJkQ2FudmFzLnN0eWxlLmN1cnNvciA9ICdkZWZhdWx0JztcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5ib2FyZC5oaXRUZXN0KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMuYm9hcmQuc2V0SG92ZXIoaGl0KTtcbiAgICAgIHRoaXMuYm9hcmRDYW52YXMuc3R5bGUuY3Vyc29yID0gaGl0ID8gJ3BvaW50ZXInIDogJ2RlZmF1bHQnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ib2FyZENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdib2FyZCcgfHwgdGhpcy5zdGF0ZS50YWJsZXRPcGVuKSByZXR1cm47XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5ib2FyZC5oaXRUZXN0KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGlmICghaGl0KSByZXR1cm47XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgaWYgKGhpdC50eXBlID09PSAnc3RhdGlvbicgJiYgaGl0LnN0YXRpb25JZCkge1xuICAgICAgICB0aGlzLm9wZW5TdGF0aW9uKGhpdC5zdGF0aW9uSWQpO1xuICAgICAgfSBlbHNlIGlmIChoaXQudHlwZSA9PT0gJ2Jvc3MnKSB7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmxlbmd0aCA+PSBTVEFUSU9OUy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLm9wZW5Cb3NzKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgICAgICBgUmVzdG9yZSBhbGwgNiBsYWIgc3RhdGlvbnMgZmlyc3QgKCR7dGhpcy5zdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5sZW5ndGh9LzYgY29tcGxldGUpIWBcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHM6IEVzY2FwZSBjbG9zZXMgdGFibGV0L3N0YXRpb24sIDEtNiBvcGVucyBzdGF0aW9ucyBvbiBib2FyZFxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUudGFibGV0T3Blbikge1xuICAgICAgICAgIHRoaXMuc3RhdGUudGFibGV0T3BlbiA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ3N0YXRpb24nIHx8IHRoaXMuc3RhdGUuc2NyZWVuID09PSAnYm9zcycpIHtcbiAgICAgICAgICB0aGlzLnJldHVyblRvQm9hcmQoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXRlLnNjcmVlbiA9PT0gJ2JvYXJkJyAmJiAhdGhpcy5zdGF0ZS50YWJsZXRPcGVuKSB7XG4gICAgICAgIGNvbnN0IG51bSA9IHBhcnNlSW50KGUua2V5LCAxMCk7XG4gICAgICAgIGlmIChudW0gPj0gMSAmJiBudW0gPD0gNikge1xuICAgICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5vcGVuU3RhdGlvbihudW0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZUhhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLnN0YXRlLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgb3BlblN0YXRpb246IChpZDogbnVtYmVyKSA9PiB0aGlzLm9wZW5TdGF0aW9uKGlkKSxcbiAgICAgIG9wZW5Cb3NzOiAoKSA9PiB0aGlzLm9wZW5Cb3NzKCksXG4gICAgICBjb21wbGV0ZUFsbFN0YXRpb25zRm9yVGVzdDogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXRlLmNvbXBsZXRlZFN0YXRpb25zID0gU1RBVElPTlMubWFwKChzKSA9PiBzLmlkKTtcbiAgICAgICAgdGhpcy5zdGF0ZS51bmxvY2tlZENsdWVzID0gU1RBVElPTlMubWFwKChzKSA9PiBzLmlkKTtcbiAgICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKG5vdyAtIHRoaXMubGFzdFJhZlRpbWUpIC8gMTAwMCkpO1xuICAgIHRoaXMubGFzdFJhZlRpbWUgPSBub3c7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5ib2FyZC5yZW5kZXIodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5jb25mZXR0aS5yZW5kZXIoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYm9hcmQudXBkYXRlKGR0KTtcbiAgICB0aGlzLmNvbmZldHRpLnVwZGF0ZShkdCk7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0ID0gJyc7XG4gICAgICAgIGNvbnN0IHRvYXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW0tdG9hc3QnKTtcbiAgICAgICAgaWYgKHRvYXN0RWwpIHRvYXN0RWwucmVtb3ZlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aXZlR2FtZXBsYXkgPVxuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdib2FyZCcgfHxcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAnc3RhdGlvbicgfHxcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID09PSAnYm9zcyc7XG5cbiAgICBpZiAoYWN0aXZlR2FtZXBsYXkgJiYgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nU2VjID4gMCkge1xuICAgICAgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nU2VjID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nU2VjIC0gZHQpO1xuICAgICAgY29uc3Qgd2hvbGUgPSBNYXRoLmNlaWwodGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nU2VjKTtcbiAgICAgIGlmICh3aG9sZSAhPT0gdGhpcy5sYXN0SHVkU2Vjb25kKSB7XG4gICAgICAgIHRoaXMubGFzdEh1ZFNlY29uZCA9IHdob2xlO1xuICAgICAgICBjb25zdCB0aW1lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lci12YWwnKTtcbiAgICAgICAgaWYgKHRpbWVyRWwpIHtcbiAgICAgICAgICB0aW1lckVsLnRleHRDb250ZW50ID0gdGhpcy5mb3JtYXRDbG9jayh3aG9sZSk7XG4gICAgICAgICAgdGltZXJFbC5wYXJlbnRFbGVtZW50Py5jbGFzc0xpc3QudG9nZ2xlKCdpcy11cmdlbnQnLCB3aG9sZSA8PSA2MCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHdob2xlIDw9IDEwICYmIHdob2xlID4gMCkge1xuICAgICAgICAgIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RhdGUudGltZVJlbWFpbmluZ1NlYyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmb3JtYXRDbG9jayhzZWM6IG51bWJlcik6IHN0cmluZyB7XG4gICAgY29uc3QgbSA9IE1hdGguZmxvb3Ioc2VjIC8gNjApO1xuICAgIGNvbnN0IHMgPSBzZWMgJSA2MDtcbiAgICByZXR1cm4gYCR7U3RyaW5nKG0pLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHMpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdFRleHQgPSBtc2c7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gMi44O1xuICAgIGxldCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtbS10b2FzdCcpO1xuICAgIGlmICghZWwpIHtcbiAgICAgIGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBlbC5pZCA9ICdtbS10b2FzdCc7XG4gICAgICBlbC5jbGFzc05hbWUgPSAnbW0tdG9hc3QnO1xuICAgICAgdGhpcy51aVJvb3QuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH1cbiAgICBlbC50ZXh0Q29udGVudCA9IG1zZztcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRNaXNzaW9uKCk6IHZvaWQge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYXVkaW8ucGxheSgnY29uZmV0dGknKTtcbiAgICB0aGlzLnN0YXRlLnRlYW1zID0gdGhpcy5idWlsZFRlYW1zKCk7XG4gICAgdGhpcy5zdGF0ZS5hY3RpdmVUZWFtSW5kZXggPSAwO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhdGUuY29tcGxldGVkU3RhdGlvbnMgPSBbXTtcbiAgICB0aGlzLnN0YXRlLnVubG9ja2VkQ2x1ZXMgPSBbXTtcbiAgICB0aGlzLnN0YXRlLmJvc3NDb21wbGV0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLnRvdGFsVGltZVNlYyA9IHRoaXMuc2V0dXBNaW51dGVzICogNjA7XG4gICAgdGhpcy5zdGF0ZS50aW1lUmVtYWluaW5nU2VjID0gdGhpcy5zZXR1cE1pbnV0ZXMgKiA2MDtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdib2FyZCc7XG4gICAgdGhpcy5jb25mZXR0aS5idXJzdCh3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNSwgd2luZG93LmlubmVySGVpZ2h0ICogMC4zNSwgMzYpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB0aGlzLnNob3dUb2FzdCgnTGFiIGVtZXJnZW5jeSEgQ2xpY2sgU3RhdGlvbiAxIChvciBhbnkgc3RhdGlvbikgdG8gYmVnaW4gcmVzdG9yaW5nIHRoZSBsYWIhJyk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRpb25DYWxsYmFja3MoKTogU3RhdGlvbkNhbGxiYWNrcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGF3YXJkUG9pbnRzOiAocG9pbnRzLCBmZWVkYmFjaywgYnVyc3RYLCBidXJzdFkpID0+IHtcbiAgICAgICAgY29uc3QgdGVhbSA9IHRoaXMuc3RhdGUudGVhbXNbdGhpcy5zdGF0ZS5hY3RpdmVUZWFtSW5kZXhdO1xuICAgICAgICBpZiAodGVhbSkge1xuICAgICAgICAgIHRlYW0uc2NvcmUgKz0gcG9pbnRzO1xuICAgICAgICAgIHRlYW0uc3RyZWFrICs9IDE7XG4gICAgICAgICAgdGVhbS5jb3JyZWN0Q291bnQgKz0gMTtcbiAgICAgICAgICB0ZWFtLmF0dGVtcHRzQ291bnQgKz0gMTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN0YXRlLnNjb3JlID0gdGhpcy5zdGF0ZS50ZWFtcy5yZWR1Y2UoKHN1bSwgdCkgPT4gc3VtICsgdC5zY29yZSwgMCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2NvcnJlY3QnKTtcbiAgICAgICAgYXVkaW8ucGxheSgnY29uZmV0dGknKTtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5idXJzdChidXJzdFgsIGJ1cnN0WSwgNDQpO1xuICAgICAgICB0aGlzLnVwZGF0ZUh1ZFNjb3JlYm9hcmQoKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoYCske3BvaW50c30gcHRzICgke3RlYW0/Lm5hbWUgPz8gJ1RlYW0nfSk6ICR7ZmVlZGJhY2suc2xpY2UoMCwgNzIpfWApO1xuICAgICAgfSxcbiAgICAgIHJlY29yZE1pc3M6IChmZWVkYmFjaykgPT4ge1xuICAgICAgICBjb25zdCB0ZWFtID0gdGhpcy5zdGF0ZS50ZWFtc1t0aGlzLnN0YXRlLmFjdGl2ZVRlYW1JbmRleF07XG4gICAgICAgIGlmICh0ZWFtKSB7XG4gICAgICAgICAgdGVhbS5zdHJlYWsgPSAwO1xuICAgICAgICAgIHRlYW0uYXR0ZW1wdHNDb3VudCArPSAxO1xuICAgICAgICB9XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KGZlZWRiYWNrKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoc3RhdGlvbklkKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5zdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5pbmNsdWRlcyhzdGF0aW9uSWQpKSB7XG4gICAgICAgICAgdGhpcy5zdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5wdXNoKHN0YXRpb25JZCk7XG4gICAgICAgICAgdGhpcy5zdGF0ZS51bmxvY2tlZENsdWVzLnB1c2goc3RhdGlvbklkKTtcbiAgICAgICAgICBjb25zdCB0ZWFtID0gdGhpcy5zdGF0ZS50ZWFtc1t0aGlzLnN0YXRlLmFjdGl2ZVRlYW1JbmRleF07XG4gICAgICAgICAgaWYgKHRlYW0pIHRlYW0uc2NvcmUgKz0gMTUwO1xuICAgICAgICAgIHRoaXMuc3RhdGUuc2NvcmUgPSB0aGlzLnN0YXRlLnRlYW1zLnJlZHVjZSgoc3VtLCB0KSA9PiBzdW0gKyB0LnNjb3JlLCAwKTtcbiAgICAgICAgfVxuICAgICAgICBhdWRpby5wbGF5KCdsZXZlbENvbXBsZXRlJyk7XG4gICAgICAgIHRoaXMuY29uZmV0dGkuY2VsZWJyYXRpb25TaG93ZXIoKTtcbiAgICAgICAgY29uc3Qgc3QgPSBTVEFUSU9OUy5maW5kKChzKSA9PiBzLmlkID09PSBzdGF0aW9uSWQpO1xuICAgICAgICB0aGlzLnJldHVyblRvQm9hcmQoKTtcbiAgICAgICAgdGhpcy5zaG93VG9hc3QoXG4gICAgICAgICAgYFN0YXRpb24gJHtzdGF0aW9uSWR9IFJlc3RvcmVkISBOZXcgY2x1ZSB1bmxvY2tlZCBpbiBEaWdpdGFsIFJlZmVyZW5jZSBUYWJsZXQ6ICR7XG4gICAgICAgICAgICBzdD8uY2x1ZVRpdGxlID8/ICcnXG4gICAgICAgICAgfWBcbiAgICAgICAgKTtcbiAgICAgIH0sXG4gICAgICBnZXRHb2dnbGVzQm9udXNTZWM6ICgpID0+ICh0aGlzLnN0YXRlLmdvZ2dsZXNFcXVpcHBlZCA/IDE1IDogMCksXG4gICAgICBvcGVuVGFibGV0OiAodGFiKSA9PiB7XG4gICAgICAgIHRoaXMudGFibGV0VGFiID0gdGFiID8/ICdjbHVlcyc7XG4gICAgICAgIHRoaXMuc3RhdGUudGFibGV0T3BlbiA9IHRydWU7XG4gICAgICAgIHRoaXMucmVuZGVyVGFibGV0T25seSgpO1xuICAgICAgfSxcbiAgICAgIGFjdGl2ZVRlYW1OYW1lOiAoKSA9PiB0aGlzLnN0YXRlLnRlYW1zW3RoaXMuc3RhdGUuYWN0aXZlVGVhbUluZGV4XT8ubmFtZSA/PyAnVGVhbSAxJyxcbiAgICAgIGFjdGl2ZVRlYW1Db2xvcjogKCkgPT4gdGhpcy5zdGF0ZS50ZWFtc1t0aGlzLnN0YXRlLmFjdGl2ZVRlYW1JbmRleF0/LmNvbG9yID8/ICcjMDBCOEQ5JyxcbiAgICAgIG5leHRUdXJuOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLnRlYW1zLmxlbmd0aCA+IDEpIHtcbiAgICAgICAgICB0aGlzLnN0YXRlLmFjdGl2ZVRlYW1JbmRleCA9XG4gICAgICAgICAgICAodGhpcy5zdGF0ZS5hY3RpdmVUZWFtSW5kZXggKyAxKSAlIHRoaXMuc3RhdGUudGVhbXMubGVuZ3RoO1xuICAgICAgICAgIHRoaXMudXBkYXRlSHVkU2NvcmVib2FyZCgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIG9wZW5TdGF0aW9uKHN0YXRpb25JZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhbnVwQWN0aXZlU3RhdGlvbigpO1xuICAgIGNvbnN0IG1ldGEgPSBTVEFUSU9OUy5maW5kKChzKSA9PiBzLmlkID09PSBzdGF0aW9uSWQpO1xuICAgIGlmICghbWV0YSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhdGUuY3VycmVudFN0YXRpb25JZCA9IHN0YXRpb25JZDtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdzdGF0aW9uJztcbiAgICB0aGlzLnN0YXRlLnBsYXllciA9IHsgeDogbWV0YS5ieCwgeTogbWV0YS5ieSB9O1xuICAgIHRoaXMucmVuZGVyVUkoKTtcblxuICAgIGNvbnN0IG1vdW50VGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXRpb24tbW91bnQnKTtcbiAgICBpZiAoIW1vdW50VGFyZ2V0KSByZXR1cm47XG4gICAgY29uc3QgY2IgPSB0aGlzLmdldFN0YXRpb25DYWxsYmFja3MoKTtcbiAgICBpZiAoc3RhdGlvbklkID09PSAxKSB0aGlzLmFjdGl2ZVN0YXRpb25DbGVhbnVwID0gbW91bnRTdGF0aW9uMShtb3VudFRhcmdldCwgY2IpO1xuICAgIGVsc2UgaWYgKHN0YXRpb25JZCA9PT0gMikgdGhpcy5hY3RpdmVTdGF0aW9uQ2xlYW51cCA9IG1vdW50U3RhdGlvbjIobW91bnRUYXJnZXQsIGNiKTtcbiAgICBlbHNlIGlmIChzdGF0aW9uSWQgPT09IDMpIHRoaXMuYWN0aXZlU3RhdGlvbkNsZWFudXAgPSBtb3VudFN0YXRpb24zKG1vdW50VGFyZ2V0LCBjYik7XG4gICAgZWxzZSBpZiAoc3RhdGlvbklkID09PSA0KSB0aGlzLmFjdGl2ZVN0YXRpb25DbGVhbnVwID0gbW91bnRTdGF0aW9uNChtb3VudFRhcmdldCwgY2IpO1xuICAgIGVsc2UgaWYgKHN0YXRpb25JZCA9PT0gNSkgdGhpcy5hY3RpdmVTdGF0aW9uQ2xlYW51cCA9IG1vdW50U3RhdGlvbjUobW91bnRUYXJnZXQsIGNiKTtcbiAgICBlbHNlIGlmIChzdGF0aW9uSWQgPT09IDYpIHRoaXMuYWN0aXZlU3RhdGlvbkNsZWFudXAgPSBtb3VudFN0YXRpb242KG1vdW50VGFyZ2V0LCBjYik7XG4gIH1cblxuICBwcml2YXRlIG9wZW5Cb3NzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYW51cEFjdGl2ZVN0YXRpb24oKTtcbiAgICB0aGlzLnN0YXRlLmN1cnJlbnRTdGF0aW9uSWQgPSBudWxsO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2Jvc3MnO1xuICAgIHRoaXMuc3RhdGUucGxheWVyID0geyB4OiAwLjUsIHk6IDAuNSB9O1xuICAgIHRoaXMucmVuZGVyVUkoKTtcblxuICAgIGNvbnN0IG1vdW50VGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXRpb24tbW91bnQnKTtcbiAgICBpZiAoIW1vdW50VGFyZ2V0KSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVTdGF0aW9uQ2xlYW51cCA9IG1vdW50Qm9zc1JvdW5kKG1vdW50VGFyZ2V0LCB0aGlzLmdldFN0YXRpb25DYWxsYmFja3MoKSwgKCkgPT4ge1xuICAgICAgdGhpcy5zdGF0ZS5ib3NzQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY2xlYW51cEFjdGl2ZVN0YXRpb24oKTtcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgYXVkaW8ucGxheSgnbGV2ZWxDb21wbGV0ZScpO1xuICAgICAgdGhpcy5jb25mZXR0aS5jZWxlYnJhdGlvblNob3dlcigpO1xuICAgICAgdm9pZCBzYXZlU3RvcmFnZSgnbWF0dGVyX21heWhlbV9iZXN0X3Njb3JlJywgU3RyaW5nKHRoaXMuc3RhdGUuc2NvcmUpKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuVG9Cb2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFudXBBY3RpdmVTdGF0aW9uKCk7XG4gICAgdGhpcy5zdGF0ZS5jdXJyZW50U3RhdGlvbklkID0gbnVsbDtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdib2FyZCc7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhbnVwQWN0aXZlU3RhdGlvbigpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICBhdWRpby5wbGF5KCd3cm9uZycpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYW51cEFjdGl2ZVN0YXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlU3RhdGlvbkNsZWFudXApIHtcbiAgICAgIHRoaXMuYWN0aXZlU3RhdGlvbkNsZWFudXAoKTtcbiAgICAgIHRoaXMuYWN0aXZlU3RhdGlvbkNsZWFudXAgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkU2NvcmVib2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmVib2FyZCcpO1xuICAgIGlmICghc2IpIHJldHVybjtcbiAgICBzYi5pbm5lckhUTUwgPSB0aGlzLnJlbmRlclNjb3JlYm9hcmRIdG1sKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjb3JlYm9hcmRIdG1sKCk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHRoaXMuc3RhdGUudGVhbXNcbiAgICAgIC5tYXAoXG4gICAgICAgICh0LCBpZHgpID0+IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0ZWFtLWJhZGdlICR7aWR4ID09PSB0aGlzLnN0YXRlLmFjdGl2ZVRlYW1JbmRleCA/ICdpcy1hY3RpdmUnIDogJyd9XCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidGVhbS1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHt0LmNvbG9yfVwiPjwvc3Bhbj5cbiAgICAgICAgPHNwYW4+JHt0aGlzLmVzY2FwZUh0bWwodC5uYW1lKX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwidGVhbS1iYWRnZS1zY29yZVwiPiR7dC5zY29yZX08L3NwYW4+XG4gICAgICA8L2Rpdj5cbiAgICBgXG4gICAgICApXG4gICAgICAuam9pbignJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZEh0bWwoKTogc3RyaW5nIHtcbiAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKHRoaXMuc3RhdGUudGltZVJlbWFpbmluZ1NlYyk7XG4gICAgY29uc3QgZ29nZ2xlc1BpbGwgPSB0aGlzLnN0YXRlLmdvZ2dsZXNFcXVpcHBlZFxuICAgICAgPyBgPHNwYW4gY2xhc3M9XCJtbS1waWxsIG1tLXBpbGwtdGVhbFwiPlx1RDgzRVx1REQ3RCArMTVzPC9zcGFuPmBcbiAgICAgIDogJyc7XG4gICAgcmV0dXJuIGBcbiAgICAgIDxkaXYgY2xhc3M9XCJodWQtYmFyIHBvaW50ZXItYXV0b1wiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC10aW1lciAke3NlY3MgPD0gNjAgPyAnaXMtdXJnZW50JyA6ICcnfVwiPlxuICAgICAgICAgICAgXHUyM0YxIDxzcGFuIGlkPVwiaHVkLXRpbWVyLXZhbFwiPiR7dGhpcy5mb3JtYXRDbG9jayhzZWNzKX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsIG1tLXBpbGwtZ3JlZW5cIj5cdTI2QTEgJHt0aGlzLnN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmxlbmd0aH0vNiBSZXN0b3JlZDwvc3Bhbj5cbiAgICAgICAgICAke2dvZ2dsZXNQaWxsfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXNjb3JlYm9hcmRcIiBpZD1cImh1ZC1zY29yZWJvYXJkXCI+XG4gICAgICAgICAgJHt0aGlzLnJlbmRlclNjb3JlYm9hcmRIdG1sKCl9XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWJ0biBtbS1idG4tc20gbW0tYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLXRhYmxldFwiPlx1RDgzRFx1RENGMSBSZWZlcmVuY2UgVGFibGV0PC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtbS1idG4gbW0tYnRuLXNtXCIgaWQ9XCJidG4tbXV0ZVwiPiR7XG4gICAgICAgICAgICB0aGlzLnN0YXRlLm11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIEF1ZGlvJ1xuICAgICAgICAgIH08L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUYWJsZXRIdG1sKCk6IHN0cmluZyB7XG4gICAgaWYgKCF0aGlzLnN0YXRlLnRhYmxldE9wZW4pIHJldHVybiAnJztcbiAgICBsZXQgY29udGVudCA9ICcnO1xuICAgIGlmICh0aGlzLnRhYmxldFRhYiA9PT0gJ2NsdWVzJykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSBTVEFUSU9OUy5maWx0ZXIoKHMpID0+IHRoaXMuc3RhdGUudW5sb2NrZWRDbHVlcy5pbmNsdWRlcyhzLmlkKSk7XG4gICAgICBjb250ZW50ID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW0tc3ViaGVhZFwiPkVzc2VudGlhbCBMYWIgRm9ybXVsYXM8L2Rpdj5cbiAgICAgICAgJHtGT1JNVUxBUy5tYXAoXG4gICAgICAgICAgKGYpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0YWJsZXQtY2FyZC1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFibGV0LXRlcm1cIj4ke2YubmFtZX08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFibGV0LWZvcm11bGFcIj4ke2YuZXhwcn08L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwidGFibGV0LWRlc2NcIj4ke2Yubm90ZX08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGBcbiAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1tLXN1YmhlYWRcIiBzdHlsZT1cIm1hcmdpbi10b3A6OHB4XCI+VW5sb2NrZWQgU3RhdGlvbiBDbHVlcyAoJHt1bmxvY2tlZC5sZW5ndGh9LzYpPC9kaXY+XG4gICAgICAgICR7XG4gICAgICAgICAgdW5sb2NrZWQubGVuZ3RoID09PSAwXG4gICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwidGFibGV0LWNhcmRcIj48cCBjbGFzcz1cInRhYmxldC1kZXNjXCI+Q29tcGxldGUgbGFiIHN0YXRpb25zIG9uIHRoZSBib2FyZCB0byB1bmxvY2sgc2NpZW5jZSBjbHVlcyBmb3IgdGhlIEZpbmFsIEJvc3MgT3ZlcnJpZGUhPC9wPjwvZGl2PmBcbiAgICAgICAgICAgIDogdW5sb2NrZWRcbiAgICAgICAgICAgICAgICAubWFwKFxuICAgICAgICAgICAgICAgICAgKHMpID0+IGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC1jYXJkXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC1jYXJkLWhlYWRcIj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFibGV0LXRlcm1cIj4ke3MuaWNvbn0gJHtzLmNsdWVUaXRsZX08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC1ibHVlXCI+JHtzLnNvbFRhZ308L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPHAgY2xhc3M9XCJ0YWJsZXQtZGVzY1wiPiR7cy5jbHVlVGV4dH08L3A+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYFxuICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAuam9pbignJylcbiAgICAgICAgfVxuICAgICAgYDtcbiAgICB9IGVsc2UgaWYgKHRoaXMudGFibGV0VGFiID09PSAndm9jYWInKSB7XG4gICAgICBjb250ZW50ID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwibW0tc3ViaGVhZFwiPktleSA4dGgtR3JhZGUgUGh5c2ljYWwgU2NpZW5jZSBUZXJtcyAoMTApPC9kaXY+XG4gICAgICAgICR7Vk9DQUJVTEFSWV9URVJNUy5tYXAoXG4gICAgICAgICAgKHYpID0+IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LWNhcmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0YWJsZXQtY2FyZC1oZWFkXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGFibGV0LXRlcm1cIj4ke3YudGVybX08L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbCBtbS1waWxsLXRlYWxcIj4ke3YudGFnfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJ0YWJsZXQtZGVzY1wiPiR7di5kZWZpbml0aW9ufTwvcD5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwidGFibGV0LWV4YW1wbGVcIj5FeGFtcGxlOiAke3YuZXhhbXBsZX08L3A+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIGBcbiAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgIGA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnRlbnQgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtbS1zdWJoZWFkXCI+UHVyZSBTdWJzdGFuY2UgUHJvcGVydHkgVGFibGU8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC1jYXJkXCIgc3R5bGU9XCJwYWRkaW5nOjA7b3ZlcmZsb3c6aGlkZGVuXCI+XG4gICAgICAgICAgPHRhYmxlIGNsYXNzPVwidGFibGV0LXRhYmxlXCI+XG4gICAgICAgICAgICA8dGhlYWQ+XG4gICAgICAgICAgICAgIDx0cj48dGg+U3Vic3RhbmNlPC90aD48dGg+RGVuc2l0eTwvdGg+PHRoPkNvbG9yPC90aD48dGg+TWVsdCBQdDwvdGg+PC90cj5cbiAgICAgICAgICAgIDwvdGhlYWQ+XG4gICAgICAgICAgICA8dGJvZHk+XG4gICAgICAgICAgICAgICR7U1VCU1RBTkNFX1RBQkxFLm1hcChcbiAgICAgICAgICAgICAgICAocykgPT4gYFxuICAgICAgICAgICAgICAgIDx0cj5cbiAgICAgICAgICAgICAgICAgIDx0ZD48c3Ryb25nPiR7cy5uYW1lfTwvc3Ryb25nPjwvdGQ+XG4gICAgICAgICAgICAgICAgICA8dGQ+JHtzLmRlbnNpdHl9IGcvY21cdTAwQjM8L3RkPlxuICAgICAgICAgICAgICAgICAgPHRkPiR7cy5jb2xvcn08L3RkPlxuICAgICAgICAgICAgICAgICAgPHRkPiR7cy5tZWx0aW5nUG9pbnRDfVx1MDBCMEM8L3RkPlxuICAgICAgICAgICAgICAgIDwvdHI+XG4gICAgICAgICAgICAgIGBcbiAgICAgICAgICAgICAgKS5qb2luKCcnKX1cbiAgICAgICAgICAgIDwvdGJvZHk+XG4gICAgICAgICAgPC90YWJsZT5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0YWJsZXQtY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0YWJsZXQtdGVybVwiPkZsb2F0IHZzLiBTaW5rIFJ1bGU8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInRhYmxldC1kZXNjXCI+V2F0ZXIgaGFzIGEgZGVuc2l0eSBvZiA8c3Ryb25nPjEuMCBnL2NtXHUwMEIzPC9zdHJvbmc+LiBTdWJzdGFuY2VzIHdpdGggRCAmbHQ7IDEuMCBmbG9hdDsgc3Vic3RhbmNlcyB3aXRoIEQgJmd0OyAxLjAgc2luayE8L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9XG5cbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC1iYWNrZHJvcCBwb2ludGVyLWF1dG9cIiBpZD1cInRhYmxldC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LWRyYXdlclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0YWJsZXQtdG9wXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LXRpdGxlXCI+XHVEODNEXHVEQ0YxIERpZ2l0YWwgUmVmZXJlbmNlIFRhYmxldDwvZGl2PlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtbS1idG4gbW0tYnRuLXNtXCIgaWQ9XCJidG4tY2xvc2UtdGFibGV0XCI+XHUyNzE1IENsb3NlPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRhYmxldC10YWJzXCI+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInRhYmxldC10YWIgJHtcbiAgICAgICAgICAgICAgdGhpcy50YWJsZXRUYWIgPT09ICdjbHVlcycgPyAnaXMtYWN0aXZlJyA6ICcnXG4gICAgICAgICAgICB9XCIgZGF0YS10YWI9XCJjbHVlc1wiPkZvcm11bGFzICYgQ2x1ZXM8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidGFibGV0LXRhYiAke1xuICAgICAgICAgICAgICB0aGlzLnRhYmxldFRhYiA9PT0gJ3ZvY2FiJyA/ICdpcy1hY3RpdmUnIDogJydcbiAgICAgICAgICAgIH1cIiBkYXRhLXRhYj1cInZvY2FiXCI+MTAgVm9jYWIgVGVybXM8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidGFibGV0LXRhYiAke1xuICAgICAgICAgICAgICB0aGlzLnRhYmxldFRhYiA9PT0gJ3RhYmxlJyA/ICdpcy1hY3RpdmUnIDogJydcbiAgICAgICAgICAgIH1cIiBkYXRhLXRhYj1cInRhYmxlXCI+UHJvcGVydHkgVGFibGU8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFibGV0LWJvZHlcIj4ke2NvbnRlbnR9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGFibGV0T25seSgpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFibGV0LWJhY2tkcm9wJyk/LnJlbW92ZSgpO1xuICAgIGlmICghdGhpcy5zdGF0ZS50YWJsZXRPcGVuKSByZXR1cm47XG4gICAgY29uc3Qgd3JhcHBlciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIHdyYXBwZXIuaW5uZXJIVE1MID0gdGhpcy5yZW5kZXJUYWJsZXRIdG1sKCk7XG4gICAgY29uc3QgZWwgPSB3cmFwcGVyLmZpcnN0RWxlbWVudENoaWxkO1xuICAgIGlmIChlbCkge1xuICAgICAgdGhpcy51aVJvb3QuYXBwZW5kQ2hpbGQoZWwpO1xuICAgICAgdGhpcy53aXJlVGFibGV0SGFuZGxlcnMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHdpcmVUYWJsZXRIYW5kbGVycygpOiB2b2lkIHtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXRhYmxldCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXRlLnRhYmxldE9wZW4gPSBmYWxzZTtcbiAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWJsZXQtYmFja2Ryb3AnKT8ucmVtb3ZlKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhYmxldC1iYWNrZHJvcCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KS5pZCA9PT0gJ3RhYmxldC1iYWNrZHJvcCcpIHtcbiAgICAgICAgdGhpcy5zdGF0ZS50YWJsZXRPcGVuID0gZmFsc2U7XG4gICAgICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWJsZXQtYmFja2Ryb3AnKT8ucmVtb3ZlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy50YWJsZXQtdGFiJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMudGFibGV0VGFiID0gYnRuLmRhdGFzZXQudGFiIGFzICdjbHVlcycgfCAndm9jYWInIHwgJ3RhYmxlJztcbiAgICAgICAgdGhpcy5yZW5kZXJUYWJsZXRPbmx5KCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgd2lyZUh1ZEhhbmRsZXJzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGFibGV0Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN0YXRlLnRhYmxldE9wZW4gPSAhdGhpcy5zdGF0ZS50YWJsZXRPcGVuO1xuICAgICAgdGhpcy5yZW5kZXJUYWJsZXRPbmx5KCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhdGUubXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKTtcbiAgICAgIGlmIChidG4pIGJ0bi50ZXh0Q29udGVudCA9IHRoaXMuc3RhdGUubXV0ZWQgPyAnXHVEODNEXHVERDA3IE11dGVkJyA6ICdcdUQ4M0RcdUREMEEgQXVkaW8nO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzID0gdGhpcy5zdGF0ZS5zY3JlZW47XG4gICAgaWYgKHMgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKHMgPT09ICdib2FyZCcpIHtcbiAgICAgIHRoaXMucmVuZGVyQm9hcmRPdmVybGF5KCk7XG4gICAgfSBlbHNlIGlmIChzID09PSAnc3RhdGlvbicgfHwgcyA9PT0gJ2Jvc3MnKSB7XG4gICAgICB0aGlzLnJlbmRlclN0YXRpb25TaGVsbCgpO1xuICAgIH0gZWxzZSBpZiAocyA9PT0gJ3ZpY3RvcnknIHx8IHMgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyRW5kU2NyZWVuKHMgPT09ICd2aWN0b3J5Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUaXRsZVNjcmVlbigpOiB2b2lkIHtcbiAgICB0aGlzLnVpUm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmFja2Ryb3AgcG9pbnRlci1hdXRvXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWhlcm9cIj5cbiAgICAgICAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvbGFiX21hc2NvdC5wbmdcIiBhbHQ9XCJMYWIgQm90IE1hc2NvdFwiIGNsYXNzPVwidGl0bGUtbWFzY290XCIgLz5cbiAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUta2lja2VyXCI+XHVEODNEXHVERDJDIDhUSC1HUkFERSBQSFlTSUNBTCBTQ0lFTkNFIEVTQ0FQRTwvc3Bhbj5cbiAgICAgICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPk1BVFRFUiBNQVlIRU08L2gxPlxuICAgICAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlxuICAgICAgICAgICAgICAgIFRoZSBzY2llbmNlIGxhYiBoYXMgbWFsZnVuY3Rpb25lZCEgUmFjZSB0aGUgY2xvY2sgYWNyb3NzIDxzdHJvbmc+NiBpbnRlcmFjdGl2ZSBsYWIgc3RhdGlvbnM8L3N0cm9uZz5cdTIwMTRtYXN0ZXJpbmcgU3RhdGVzIG9mIE1hdHRlciwgUGhhc2UgQ2hhbmdlcywgTGFiIFRvb2xzLCBEZW5zaXR5LCBIYXphcmQgQ2xlYW51cCwgYW5kIEtpbmV0aWMgRW5lcmd5XHUyMDE0dG8gdW5sb2NrIHRoZSA8c3Ryb25nPkNvcmUgQ29udGFpbm1lbnQgT3ZlcnJpZGU8L3N0cm9uZz4hXG4gICAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNldHVwLWdyaWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZXR1cC1wYW5lbFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2V0dXAtbGFiZWxcIj5cbiAgICAgICAgICAgICAgICA8c3Bhbj4xLiBDaG9vc2UgVGVhbXMgKDFcdTIwMTM0KTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1tLXBpbGwgbW0tcGlsbC1ibHVlXCI+JHt0aGlzLnNldHVwVGVhbUNvdW50fSAke1xuICAgICAgdGhpcy5zZXR1cFRlYW1Db3VudCA9PT0gMSA/ICdUZWFtJyA6ICdUZWFtcydcbiAgICB9PC9zcGFuPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRlYW0tY291bnQtcm93XCI+XG4gICAgICAgICAgICAgICAgJHtbMSwgMiwgMywgNF1cbiAgICAgICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgICAgIChuKSA9PiBgXG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNvdW50LWJ0biAke1xuICAgICAgICAgICAgICAgICAgICB0aGlzLnNldHVwVGVhbUNvdW50ID09PSBuID8gJ2lzLWFjdGl2ZScgOiAnJ1xuICAgICAgICAgICAgICAgICAgfVwiIGRhdGEtY291bnQ9XCIke259XCI+JHtufTwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGBcbiAgICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0ZWFtLWlucHV0c1wiPlxuICAgICAgICAgICAgICAgICR7QXJyYXkuZnJvbSh7IGxlbmd0aDogdGhpcy5zZXR1cFRlYW1Db3VudCB9LCAoXywgaSkgPT4ge1xuICAgICAgICAgICAgICAgICAgY29uc3QgcHJlc2V0ID0gVEVBTV9QUkVTRVRTW2ldO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRlYW0taW5wdXQtd3JhcFwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGVhbS1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtwcmVzZXQuY29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICAgIDxpbnB1dCB0eXBlPVwidGV4dFwiIG1heGxlbmd0aD1cIjE4XCIgZGF0YS10ZWFtLWlkeD1cIiR7aX1cIiB2YWx1ZT1cIiR7dGhpcy5lc2NhcGVIdG1sKFxuICAgICAgICAgICAgICAgICAgICB0aGlzLnNldHVwVGVhbU5hbWVzW2ldXG4gICAgICAgICAgICAgICAgICApfVwiIGFyaWEtbGFiZWw9XCJUZWFtICR7aSArIDF9IE5hbWVcIiAvPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzZXR1cC1wYW5lbFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2V0dXAtbGFiZWxcIj48c3Bhbj4yLiBMYWIgR2VhciAmIFRpbWVyPC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ29nZ2xlcy1jYXJkICR7XG4gICAgICAgICAgICAgICAgdGhpcy5zdGF0ZS5nb2dnbGVzRXF1aXBwZWQgPyAnaXMtZXF1aXBwZWQnIDogJydcbiAgICAgICAgICAgICAgfVwiIGlkPVwidG9nZ2xlLWdvZ2dsZXNcIiByb2xlPVwiYnV0dG9uXCIgdGFiaW5kZXg9XCIwXCI+XG4gICAgICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9zYWZldHlfZ29nZ2xlcy5wbmdcIiBhbHQ9XCJTYWZldHkgR29nZ2xlc1wiIGNsYXNzPVwiZ29nZ2xlcy1pbWdcIiAvPlxuICAgICAgICAgICAgICAgIDxkaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ29nZ2xlcy10aXRsZVwiPlNhZmV0eSBHb2dnbGVzOiAke1xuICAgICAgICAgICAgICAgICAgICB0aGlzLnN0YXRlLmdvZ2dsZXNFcXVpcHBlZCA/ICdFUVVJUFBFRCBcdTI3MTMnIDogJ09GRidcbiAgICAgICAgICAgICAgICAgIH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJnb2dnbGVzLWRlc2NcIj5Cb251czogKzE1IGV4dHJhIHNlY29uZHMgb24gZHJhZy1hbmQtZHJvcCAmIHRpbWVkIGNsZWFudXAgZHJpbGxzITwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2V0dXAtbGFiZWxcIiBzdHlsZT1cImZvbnQtc2l6ZToxNHB4O21hcmdpbi1ib3R0b206NnB4XCI+TGFiIENvdW50ZG93biBDbG9jazwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwidGltZXItcm93XCI+XG4gICAgICAgICAgICAgICAgJHtbMTAsIDE1LCAyMF1cbiAgICAgICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgICAgIChtKSA9PiBgXG4gICAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNvdW50LWJ0biAke1xuICAgICAgICAgICAgICAgICAgICB0aGlzLnNldHVwTWludXRlcyA9PT0gbSA/ICdpcy1hY3RpdmUnIDogJydcbiAgICAgICAgICAgICAgICAgIH1cIiBkYXRhLW1pbnM9XCIke219XCI+JHttfTowMDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGBcbiAgICAgICAgICAgICAgICAgIClcbiAgICAgICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1mb290ZXJcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibW0tcGlsbCBtbS1waWxsLXRlYWxcIj5cdUQ4M0RcdURDRjEgQnVpbHQtaW4gRGlnaXRhbCBSZWZlcmVuY2UgVGFibGV0IGluY2x1ZGVkPC9zcGFuPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtbS1idG4gbW0tYnRuLXByaW1hcnkgdGl0bGUtc3RhcnQtYnRuXCIgaWQ9XCJidG4tc3RhcnQtbWlzc2lvblwiPlxuICAgICAgICAgICAgICBcdUQ4M0RcdURFODAgU1RBUlQgTEFCIEVTQ0FQRVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1jb3VudF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zZXR1cFRlYW1Db3VudCA9IE51bWJlcihidG4uZGF0YXNldC5jb3VudCk7XG4gICAgICAgIHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MSW5wdXRFbGVtZW50PignW2RhdGEtdGVhbS1pZHhdJykuZm9yRWFjaCgoaW5wKSA9PiB7XG4gICAgICBpbnAuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihpbnAuZGF0YXNldC50ZWFtSWR4KTtcbiAgICAgICAgdGhpcy5zZXR1cFRlYW1OYW1lc1tpZHhdID0gaW5wLnZhbHVlO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcjdG9nZ2xlLWdvZ2dsZXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhdGUuZ29nZ2xlc0VxdWlwcGVkID0gIXRoaXMuc3RhdGUuZ29nZ2xlc0VxdWlwcGVkO1xuICAgICAgdGhpcy5yZW5kZXJUaXRsZVNjcmVlbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJ1tkYXRhLW1pbnNdJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2V0dXBNaW51dGVzID0gTnVtYmVyKGJ0bi5kYXRhc2V0Lm1pbnMpO1xuICAgICAgICB0aGlzLnJlbmRlclRpdGxlU2NyZWVuKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tc3RhcnQtbWlzc2lvbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRNaXNzaW9uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJvYXJkT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbGxEb25lID0gdGhpcy5zdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5sZW5ndGggPj0gU1RBVElPTlMubGVuZ3RoO1xuICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9IGBcbiAgICAgICR7dGhpcy5yZW5kZXJIdWRIdG1sKCl9XG4gICAgICA8ZGl2IGNsYXNzPVwiYm9hcmQtYm90dG9tLWJhciBwb2ludGVyLWF1dG9cIj5cbiAgICAgICAgJHtTVEFUSU9OUy5tYXAoKHMpID0+IHtcbiAgICAgICAgICBjb25zdCBkb25lID0gdGhpcy5zdGF0ZS5jb21wbGV0ZWRTdGF0aW9ucy5pbmNsdWRlcyhzLmlkKTtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGF0aW9uLXF1aWNrLWJ0biAke2RvbmUgPyAnaXMtZG9uZScgOiAnJ31cIiBkYXRhLW9wZW4tc3RhdGlvbj1cIiR7cy5pZH1cIj5cbiAgICAgICAgICAgICAgJHtkb25lID8gJ1x1MjcxMycgOiBzLmljb259ICR7cy5zaG9ydFRpdGxlfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgYDtcbiAgICAgICAgfSkuam9pbignJyl9XG4gICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3RhdGlvbi1xdWljay1idG4gaXMtYm9zc1wiIGlkPVwiYnRuLXF1aWNrLWJvc3NcIiAke1xuICAgICAgICAgIGFsbERvbmUgPyAnJyA6ICdkaXNhYmxlZCdcbiAgICAgICAgfT5cbiAgICAgICAgICBcdUQ4M0RcdURFQTggQ29yZSBPdmVycmlkZSAoJHt0aGlzLnN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmxlbmd0aH0vNilcbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgICR7dGhpcy5yZW5kZXJUYWJsZXRIdG1sKCl9XG4gICAgYDtcblxuICAgIHRoaXMud2lyZUh1ZEhhbmRsZXJzKCk7XG4gICAgdGhpcy53aXJlVGFibGV0SGFuZGxlcnMoKTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS1vcGVuLXN0YXRpb25dJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMub3BlblN0YXRpb24oTnVtYmVyKGJ0bi5kYXRhc2V0Lm9wZW5TdGF0aW9uKSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJyNidG4tcXVpY2stYm9zcycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuQm9zcygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdGF0aW9uU2hlbGwoKTogdm9pZCB7XG4gICAgY29uc3QgaXNCb3NzID0gdGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdib3NzJztcbiAgICBjb25zdCBtZXRhID0gU1RBVElPTlMuZmluZCgocykgPT4gcy5pZCA9PT0gdGhpcy5zdGF0ZS5jdXJyZW50U3RhdGlvbklkKTtcbiAgICBjb25zdCB0aXRsZSA9IGlzQm9zc1xuICAgICAgPyAnXHVEODNEXHVERUE4IEZpbmFsIEJvc3M6IENvcmUgQ29udGFpbm1lbnQgT3ZlcnJpZGUnXG4gICAgICA6IGAke21ldGE/Lmljb24gPz8gJ1x1RDgzRFx1REQyQyd9IFN0YXRpb24gJHttZXRhPy5pZH06ICR7bWV0YT8udGl0bGUgPz8gJyd9YDtcbiAgICBjb25zdCBzb2xUYWcgPSBpc0Jvc3MgPyAnUFMuMmMgXHUwMEI3IFBTLjNhL2IvZCBcdTAwQjcgUFMuNWInIDogbWV0YT8uc29sVGFnID8/ICcnO1xuXG4gICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlckh1ZEh0bWwoKX1cbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0aW9uLW92ZXJsYXkgcG9pbnRlci1hdXRvXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0aW9uLW1vZGFsXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXRpb24taGVhZGVyXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7aXNCb3NzID8gJyNGRkU0RTYnIDogbWV0YT8uYWNjZW50ID8/ICcjRTBGMkZFJ31cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0aW9uLWhlYWRlci10aXRsZVwiPlxuICAgICAgICAgICAgICA8c3Bhbj4ke3RpdGxlfTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtbS1waWxsXCI+JHtzb2xUYWd9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cIm1tLWJ0biBtbS1idG4tc21cIiBpZD1cImJ0bi1iYWNrLWJvYXJkXCI+XHUyMTkwIExhYiBCb2FyZDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0aW9uLWNvbnRlbnRcIiBpZD1cInN0YXRpb24tbW91bnRcIj48L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgICR7dGhpcy5yZW5kZXJUYWJsZXRIdG1sKCl9XG4gICAgYDtcblxuICAgIHRoaXMud2lyZUh1ZEhhbmRsZXJzKCk7XG4gICAgdGhpcy53aXJlVGFibGV0SGFuZGxlcnMoKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhY2stYm9hcmQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5yZXR1cm5Ub0JvYXJkKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckVuZFNjcmVlbih2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc29ydGVkID0gWy4uLnRoaXMuc3RhdGUudGVhbXNdLnNvcnQoKGEsIGIpID0+IGIuc2NvcmUgLSBhLnNjb3JlKTtcbiAgICBjb25zdCB0aW1lVXNlZCA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQodGhpcy5zdGF0ZS50b3RhbFRpbWVTZWMgLSB0aGlzLnN0YXRlLnRpbWVSZW1haW5pbmdTZWMpKTtcblxuICAgIHRoaXMudWlSb290LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1iYWNrZHJvcCBwb2ludGVyLWF1dG9cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1jYXJkXCI+XG4gICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9sYWJfbWFzY290LnBuZ1wiIGFsdD1cIkxhYiBCb3RcIiBzdHlsZT1cIndpZHRoOjkycHg7aGVpZ2h0OmF1dG9cIiAvPlxuICAgICAgICAgIDxoMSBjbGFzcz1cImVuZC10aXRsZVwiPiR7XG4gICAgICAgICAgICB2aWN0b3J5ID8gJ1x1RDgzQ1x1REY4OSBMQUIgUkVTVE9SRUQhJyA6ICdcdTIzRjAgVElNRSBFWFBJUkVEISdcbiAgICAgICAgICB9PC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgdmljdG9yeVxuICAgICAgICAgICAgICAgID8gYE91dHN0YW5kaW5nIHRlYW13b3JrISBZb3Ugc3RhYmlsaXplZCB0aGUgQ29yZSBSZWFjdG9yIGluIDxzdHJvbmc+JHt0aGlzLmZvcm1hdENsb2NrKFxuICAgICAgICAgICAgICAgICAgICB0aW1lVXNlZFxuICAgICAgICAgICAgICAgICAgKX08L3N0cm9uZz4gd2l0aCA8c3Ryb25nPiR7dGhpcy5zdGF0ZS5zY29yZX08L3N0cm9uZz4gdG90YWwgcG9pbnRzIWBcbiAgICAgICAgICAgICAgICA6IGBZb3UgcmVzdG9yZWQgJHt0aGlzLnN0YXRlLmNvbXBsZXRlZFN0YXRpb25zLmxlbmd0aH0vNiBzdGF0aW9ucyBhbmQgZWFybmVkIDxzdHJvbmc+JHt0aGlzLnN0YXRlLnNjb3JlfTwvc3Ryb25nPiBwb2ludHMuIFJlYWR5IGZvciBhbm90aGVyIGxhYiBzaGlmdD9gXG4gICAgICAgICAgICB9XG4gICAgICAgICAgPC9wPlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1zdGFuZGluZ3NcIj5cbiAgICAgICAgICAgICR7c29ydGVkXG4gICAgICAgICAgICAgIC5tYXAoXG4gICAgICAgICAgICAgICAgKHQsIGkpID0+IGBcbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImVuZC1yb3dcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4O2FsaWduLWl0ZW1zOmNlbnRlcjtnYXA6MTBweFwiPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MjBweFwiPiR7aSA9PT0gMCA/ICdcdUQ4M0NcdURGQzYnIDogYCMke2kgKyAxfWB9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0ZWFtLWRvdFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3QuY29sb3J9XCI+PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPHNwYW4+JHt0aGlzLmVzY2FwZUh0bWwodC5uYW1lKX08L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0ZWFtLWJhZGdlLXNjb3JlXCI+JHt0LnNjb3JlfSBwdHM8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgYFxuICAgICAgICAgICAgICApXG4gICAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7Z2FwOjEwcHg7anVzdGlmeS1jb250ZW50OmNlbnRlcjtmbGV4LXdyYXA6d3JhcFwiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJtbS1idG4gbW0tYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1wbGF5LWFnYWluXCI+XHVEODNEXHVERDA0IFBsYXkgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwibW0tYnRuIG1tLWJ0bi1zZWNvbmRhcnlcIiBpZD1cImJ0bi1iYWNrLXNldHVwXCI+XHUyNjk5XHVGRTBGIFRlYW0gU2V0dXA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydE1pc3Npb24oKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJhY2stc2V0dXAnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxufVxuXG5kb2N1bWVudC5mb250cy5yZWFkeS50aGVuKCgpID0+IHtcbiAgbmV3IE1hdHRlck1heWhlbUdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxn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SUFBSTtBQUFBLE1BQ0osV0FBVztBQUFBLE1BQ1gsVUFDRTtBQUFBLE1BQ0YsYUFDRTtBQUFBLElBQ0o7QUFBQSxFQUNGO0FBU08sTUFBTSxtQkFBZ0M7QUFBQSxJQUMzQztBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsWUFDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxZQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLFlBQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsWUFDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxZQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLFlBQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsWUFDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsTUFDTCxZQUNFO0FBQUEsTUFDRixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxNQUNMLFlBQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLE1BQ0wsWUFDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLElBQ1g7QUFBQSxFQUNGO0FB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
