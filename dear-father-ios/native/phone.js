// What only the iPhone app can do. index.html uses window.PHONE when it is there, and works without it on the web.
(() => {
  const C = window.Capacitor;
  if (!C?.isNativePlatform?.()) return;
  const plug = window.capacitorExports.registerPlugin;
  const Bells = plug('LocalNotifications'), Store = plug('Preferences'), Files = plug('Filesystem'), Share = plug('Share'), Guard = plug('Guard');
  const MOST = 60; // iOS keeps at most 64 waiting notifications
  let queue = Promise.resolve();

  // One reminder can need several notifications: a repeating one cannot be told to begin on a later day,
  // so until that day the first few are set one by one. Opening the app after it starts makes it repeat.
  function times(r, now) {
    const [h, m] = r.time.split(':').map(Number), [y, mo, d] = r.date.split('-').map(Number), start = new Date(y, mo - 1, d, h, m);
    const one = t => ({ year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate(), hour: h, minute: m });
    if (r.every === 'once') return start > now ? [one(start)] : [];
    const step = r.every === 'week' ? 7 : 1;
    if (start <= now || start - now < step * 864e5) return [{ ...(step === 7 ? { weekday: start.getDay() + 1 } : {}), hour: h, minute: m }];
    return Array.from({ length: step === 7 ? 4 : 7 }, (_, i) => one(new Date(y, mo - 1, d + i * step, h, m)));
  }

  window.PHONE = {
    times,
    // list: [{id, every, date, time}]. Replaces everything that was set before, asking for permission the first time there is something to ring. Says whether the phone may ring.
    ring(list, words, ask) {
      const job = queue.then(async () => {
        let may = (await Bells.checkPermissions()).display;
        if (may !== 'granted' && (ask || (list.length && may === 'prompt'))) may = (await Bells.requestPermissions()).display;
        const old = (await Bells.getPending()).notifications;
        if (old.length) await Bells.cancel({ notifications: old.map(n => ({ id: n.id })) });
        if (may !== 'granted') return false;
        const now = new Date(), per = list.map(r => times(r, now).map(on => ({ on, entry: r.id })));
        const all = [];
        for (let i = 0; i < 7 && all.length < MOST; i++) for (const p of per) if (p[i]) all.push(p[i]); // every reminder gets its first bell before any gets a second
        const from = old.some(n => n.id <= 100) ? 101 : 1; // never the numbers just cancelled: iOS removes those in the background, and could take the new ones with them
        const notifications = all.slice(0, MOST).map((x, i) => ({ id: from + i, title: words.title, body: words.body, sound: 'bell.wav', schedule: { on: x.on }, extra: { entry: x.entry } }));
        if (notifications.length) await Bells.schedule({ notifications });
        return true;
      });
      queue = job.catch(() => {});
      return job;
    },
    onRing(open) { Bells.addListener('localNotificationActionPerformed', a => { const id = a.notification?.extra?.entry; if (id) open(id); }); },
    langs: async () => { try { return (await Guard.langs()).list; } catch { return []; } },
    canScan: async () => { try { return (await Guard.can()).ok; } catch { return false; } },
    scan: async reason => { try { return (await Guard.scan({ reason })).ok; } catch { return false; } },
    cover(on) { Guard.cover({ on }).catch(() => {}); },
    // A second copy of the notebook in the app's own settings store, in case iOS ever clears the web storage.
    keep: (key, value) => Store.set({ key, value }).catch(() => {}),
    kept: async key => { try { return (await Store.get({ key })).value; } catch { return null; } },
    async file(name, text) {
      const { uri } = await Files.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
      try { await Share.share({ files: [uri] }); } catch { /* closed without choosing */ }
    },
    async share(text) { try { await Share.share({ text }); } catch { /* closed without choosing */ } },
  };
})();
