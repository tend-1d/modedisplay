(() => {
  const $ = id => document.getElementById(id);
  const databaseName = 'transaction-demo-local-messages';
  const databaseVersion = 1;
  const settingsKey = 'transaction-demo-message-settings';
  const sampleMessagesKey = 'transaction-demo-samples-seeded';
  const previousSampleMessagesKey = 'transaction-demo-samples-seeded-v1';
  const referenceSamplesSeededKey = 'transaction-demo-reference-samples-seeded-v1';
  const sampleMessagePrefix = 'LOCAL DEMO — NOT A REAL PAYMENT OR SMS\n';
  const notificationChannelId = 'local-demo-messages';
  const messageGroupingWindowMs = 5 * 60 * 1000;
  const conversationLongPressMs = 500;
  const defaultSettings = {
    automaticDemoSms: true,
    demoSenderName: 'BORASOFT DEMO'
  };
  const transactionNames = {
    send: 'Send Money',
    till: 'Buy Goods / Till',
    paybill: 'Pay Bill',
    pochi: 'Pochi la Biashara'
  };
  const sampleMessages = [
    { id: 'mtaani-1', sender: 'MPESA', minutesAgo: 5, unread: true, body: 'UL4IN452MY Confirmed. Ksh90.00 paid to JOAN KALONDU WAMBUIA. on 4/12/26 at 8:43 PM. New M-PESA balance is Ksh149.30. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,129.00. See all your balances now https://sa.p/kWQ' },
    { id: 'mtaani-2', sender: 'MPESA', minutesAgo: 62, unread: false, body: 'UD4IM322MP Confirmed. Ksh100.00 paid to SALVAH NDUKUYU CHELOTI. on 4/12/26 at 8:43 PM. New M-PESA balance is Ksh49.30. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,129.00. See all your balances now http//sa.p/kWQ' },
    { id: 'city-club-1', sender: 'JTL', minutesAgo: 24, unread: true, body: 'Access your JTL account anytime. Go to myaccount.jtl.co.ke and add/manage services, view bills and make payments.' },
    { id: 'city-club-2', sender: 'JTL', minutesAgo: 238, unread: true, body: 'Access your JTL account anytime. Go to myaccount.jtl.co.ke and add/manage services, view bills and make payments.' },
    { id: 'green-market-1', sender: 'HUSTLERFUND', minutesAgo: 48, unread: false, body: 'Regular partial payments help maintain a healthy Hustler Fund rating and increase your chances of accessing a higher loan limit.' },
    { id: 'green-market-2', sender: 'HUSTLERFUND', minutesAgo: 286, unread: false, body: 'Regular partial payments help maintain a healthy Hustler Fund rating and increase your chances of accessing a higher loan limit.' },
    { id: 'daily-riddle-1', sender: 'FAIBAMOBILE', minutesAgo: 92, unread: true, body: 'JTL account suspended. Go to myaccount.jtl.co.ke and add/manage services, view bills and make payments.' },
    { id: 'daily-riddle-2', sender: 'FAIBAMOBILE', minutesAgo: 368, unread: false, body: 'JTL account suspended. Go to myaccount.jtl.co.ke and add/manage services, view bills and make payments.' },
    { id: 'community-desk-1', sender: 'QUICK_MART', minutesAgo: 118, unread: false, body: '#NIKO SET NA QM HII KRISI! #QM WKD SPECIALS! Visit your nearest Quickmart branch for incredible holiday offers.' },
    { id: 'community-desk-2', sender: 'QUICK_MART', minutesAgo: 438, unread: false, body: '#NIKO SET NA QM HII KRISI! #QM WKD SPECIALS! Visit your nearest Quickmart branch for incredible holiday offers.' },
    { id: 'garden-circle-1', sender: 'Safaricom', minutesAgo: 164, unread: true, body: 'Thank You For Purchasing 1024.0 MB. Your bundle is now active and valid until...' },
    { id: 'garden-circle-2', sender: 'Safaricom', minutesAgo: 526, unread: false, body: 'Thank You For Purchasing 1024.0 MB. Your bundle is now active and valid until...' },
    { id: 'study-circle-1', sender: 'SAFARICOM', minutesAgo: 232, unread: false, body: 'Jambo, continue transacting on M-PESA to grow your FULIZA limit and improve access to credit.' },
    { id: 'study-circle-2', sender: 'SAFARICOM', minutesAgo: 622, unread: false, body: 'Jambo, continue transacting on M-PESA to grow your FULIZA limit and improve access to credit.' },
    { id: 'weekend-plans-1', sender: '20836', minutesAgo: 318, unread: true, body: 'Ee Mungu, linda watoto wetu na uwaongoze kwenye njia njema...Oh God, protect our children and guide them on the right path...' },
    { id: 'weekend-plans-2', sender: '20836', minutesAgo: 790, unread: true, body: 'Ee Mungu, linda watoto wetu na uwaongoze kwenye njia njema...Oh God, protect our children and guide them on the right path' },
    { id: 'shortcode-24101-1', sender: '24101', minutesAgo: 840, unread: true, body: 'No alert or service message was sent.lorem ipsum dolor sit amet...' },
    { id: 'shortcode-24101-2', sender: '24101', minutesAgo: 855, unread: false, body: 'Delights are hours away! Which plant tissue carries most water from the roots to the leaves?' },
    ...Array.from({ length: 11 }, (_, index) => ({
      id: `reference-knest-${index + 1}`,
      sender: 'KNEST',
      minutesAgo: 1600 + index * 6,
      unread: true,
      body: index === 0
        ? 'KNEST is a savings scheme designed to help Kenyans grow short-term savings.'
        : 'KNEST savings progress update for this local server.'
    })),
    {
      id: 'reference-brian-net',
      sender: 'BRIAN NET',
      minutesAgo: 3000,
      unread: true,
      body: 'MINUTES OFFERS 45MINS 3HRS @22 ...'
    },
    {
      id: 'reference-absa-bank',
      sender: 'AbsaBank',
      minutesAgo: 7200,
      unread: true,
      body: 'Dear ARNOLD C NDUKUYU, You have a new message in this local server.'
    }
  ];
  const disallowedSenderNames = /\b(o)\b/i;
  let settings = { ...defaultSettings };
  let databasePromise;
  let serviceWorkerPromise;
  let activeSender = '';
  let activeMessageId = '';

  function setStatus(message, isError = false) {
    const status = $('messagesStatus');
    status.textContent = message;
    status.classList.toggle('error', isError);
  }

  function openDatabase() {
    if (!('indexedDB' in window)) {
      return Promise.reject(new Error(''));
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, databaseVersion);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains('messages')) {
          const store = database.createObjectStore('messages', { keyPath: 'id' });
          store.createIndex('transactionId', 'transactionId', { unique: true });
          store.createIndex('sender', 'sender', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Unable to open local message storage.'));
      request.onblocked = () => reject(new Error('Local message storage is blocked by another open app tab.'));
    });
  }

  function database() {
    if (!databasePromise) databasePromise = openDatabase();
    return databasePromise;
  }

  async function getAllMessages() {
    const db = await database();
    return new Promise((resolve, reject) => {
      const request = db.transaction('messages', 'readonly').objectStore('messages').getAll();
      request.onsuccess = () => resolve(request.result.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      request.onerror = () => reject(request.error || new Error('Unable to read local messages.'));
    });
  }

  async function getMessageByTransactionId(transactionId) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const request = db.transaction('messages', 'readonly')
        .objectStore('messages').index('transactionId').get(transactionId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Unable to check for a duplicate message.'));
    });
  }

  async function addMessage(message) {
    const db = await database();
    try {
      await new Promise((resolve, reject) => {
        const request = db.transaction('messages', 'readwrite').objectStore('messages').add(message);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error || new Error('Unable to save the demo message.'));
      });
      return { message, inserted: true };
    } catch (error) {
      if (error.name !== 'ConstraintError') throw error;
      const existing = await getMessageByTransactionId(message.transactionId);
      if (!existing) throw error;
      return { message: existing, inserted: false };
    }
  }

  async function seedSampleMessages() {
    const samplesSeeded = localStorage.getItem(sampleMessagesKey) === 'true';
    const previousSamplesSeeded = localStorage.getItem(previousSampleMessagesKey) === 'true';
    const referenceSamplesSeeded = localStorage.getItem(referenceSamplesSeededKey) === 'true';
    const existingMessages = new Map((await getAllMessages()).map(message => [message.id, message]));
    const now = Date.now();
    for (const sample of sampleMessages) {
      const id = `sample-${sample.id}`;
      const message = existingMessages.get(id);
      const templateBody = `${sampleMessagePrefix}${sample.body}`;
      if (message && message.origin === 'LOCAL_DEMO') {
        const previousTemplateBody = message.sampleTemplateBody;
        const shouldSyncBody = previousTemplateBody
          ? message.body === previousTemplateBody
          : message.body.startsWith(sampleMessagePrefix);
        let changed = false;
        if (message.sender !== sample.sender) {
          message.sender = sample.sender;
          changed = true;
        }
        if (shouldSyncBody && message.body !== templateBody) {
          message.body = templateBody;
          changed = true;
        }
        if (message.sampleTemplateBody !== templateBody) {
          message.sampleTemplateBody = templateBody;
          changed = true;
        }
        if (message.transactionType !== 'Sample message') {
          message.transactionType = 'Sample message';
          changed = true;
        }
        if (changed) await updateMessage(message);
      } else if (
        (!samplesSeeded && (!previousSamplesSeeded || sample.id.startsWith('shortcode-24101-')))
        || (!referenceSamplesSeeded && sample.id.startsWith('reference-'))
      ) {
        await addMessage({
          id,
          transactionId: `SAMPLE-${sample.id.toLocaleUpperCase()}`,
          sender: sample.sender,
          body: templateBody,
          sampleTemplateBody: templateBody,
          transactionType: 'Sample message',
          amount: 0,
          recipient: '',
          destination: '',
          account: '',
          charges: 'N/A',
          createdAt: new Date(now - sample.minutesAgo * 60_000).toISOString(),
          unread: sample.unread,
          origin: 'LOCAL_DEMO',
          notificationStatus: 'not-requested'
        });
      }
    }

    if (!samplesSeeded) localStorage.setItem(sampleMessagesKey, 'true');
    if (!referenceSamplesSeeded) localStorage.setItem(referenceSamplesSeededKey, 'true');
  }

  async function updateMessage(message) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const request = db.transaction('messages', 'readwrite').objectStore('messages').put(message);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error || new Error('Unable to update the local message.'));
    });
  }

  async function deleteMessage(messageId) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const request = db.transaction('messages', 'readwrite').objectStore('messages').delete(messageId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error || new Error('Unable to delete the local message.'));
    });
  }

  async function deleteConversation(sender) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('messages', 'readwrite');
      const request = transaction.objectStore('messages').index('sender')
        .openCursor(IDBKeyRange.only(sender));
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        if (cursor.value.origin === 'LOCAL_DEMO') cursor.delete();
        cursor.continue();
      };
      request.onerror = () => reject(request.error || new Error('Unable to delete the local conversation.'));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('Unable to delete the local conversation.'));
      transaction.onabort = () => reject(transaction.error || new Error('Unable to delete the local conversation.'));
    });
  }

  function loadSettings() {
    try {
      const saved = localStorage.getItem(settingsKey);
      if (saved) {
        const savedSettings = JSON.parse(saved);
        settings = { ...defaultSettings, ...savedSettings };
        if (savedSettings.automaticDemoSmsVersion !== 1) settings.automaticDemoSms = true;
      }
      delete settings.theme;
      if (typeof settings.automaticDemoSms !== 'boolean') settings.automaticDemoSms = defaultSettings.automaticDemoSms;
      if (typeof settings.demoSenderName !== 'string' || !settings.demoSenderName.trim()) {
        settings.demoSenderName = defaultSettings.demoSenderName;
      }
    } catch (error) {
      console.error('Unable to read local message settings.', error);
      setStatus('Saved message settings could not be read. Defaults are active until settings can be saved.', true);
      settings = { ...defaultSettings };
    }
    $('automaticDemoSms').checked = settings.automaticDemoSms;
    $('demoSenderName').value = settings.demoSenderName;
  }

  function saveSettings() {
    const senderName = $('demoSenderName').value.trim().toUpperCase();
    if (!senderName || disallowedSenderNames.test(senderName)) {
      $('automaticDemoSms').checked = settings.automaticDemoSms;
      setStatus('Enter a fictional sender name. Names of real messaging, telecom, and financial organizations are not allowed.', true);
      return false;
    }

    const updatedSettings = {
      ...settings,
      automaticDemoSmsVersion: 1,
      automaticDemoSms: $('automaticDemoSms').checked,
      demoSenderName: senderName
    };
    try {
      localStorage.setItem(settingsKey, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Unable to save local message settings.', error);
      setStatus('Settings could not be saved in this browser. Check device storage and try again.', true);
      return false;
    }
    settings = updatedSettings;
    $('demoSenderName').value = senderName;
    setStatus(settings.automaticDemoSms
      ? 'Automatic local demo messages are on.'
      : 'Settings saved. Automatic local demo messages are off.');
    return true;
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
      return Promise.resolve(null);
    }
    if (!serviceWorkerPromise) {
      serviceWorkerPromise = navigator.serviceWorker.register('./service-worker.js')
        .then(() => navigator.serviceWorker.ready)
        .catch(error => {
          serviceWorkerPromise = null;
          console.error('Unable to register the offline app and notification worker.', error);
          setStatus('Offline notifications are unavailable here. Use HTTPS or localhost and check browser settings.', true);
          return null;
        });
    }
    return serviceWorkerPromise;
  }

  function formatDate(timestamp) {
    return new Intl.DateTimeFormat('en-KE', {
      timeZone: 'Africa/Nairobi',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(new Date(timestamp));
  }

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    const age = Date.now() - date.getTime();
    const minute = 60_000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (age >= 0 && age < hour) {
      return `${Math.max(1, Math.floor(age / minute))} min`;
    }

    const options = { timeZone: 'Africa/Nairobi' };
    if (age < day) {
      return new Intl.DateTimeFormat('en-US', {
        ...options,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(date);
    }
    if (age < 30 * day) {
      return new Intl.DateTimeFormat('en-US', {
        ...options,
        weekday: 'short'
      }).format(date);
    }
    return new Intl.DateTimeFormat('en-US', {
      ...options,
      month: 'short',
      day: 'numeric'
    }).format(date);
  }

  function formatConversationTime(timestamp) {
    const date = new Date(timestamp);
    const dateKey = value => new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Nairobi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(value);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const dayLabel = dateKey(date) === dateKey(today)
      ? 'Today'
      : dateKey(date) === dateKey(yesterday)
        ? 'Yesterday'
        : new Intl.DateTimeFormat('en-KE', {
          timeZone: 'Africa/Nairobi',
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }).format(date);
    const time = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Nairobi',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
    return `${dayLabel} • ${time}`;
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function senderColor(sender) {
    const normalizedSender = sender.trim().toLocaleUpperCase();
    if (normalizedSender === 'KNEST') return '#f5c400';
    if (normalizedSender === 'BRIAN NET') return '#9580e8';
    if (normalizedSender === 'ABSABANK') return '#dc4ca8';
    if (normalizedSender.startsWith('M')) return '#f5c400';
    const colors = ['#ee625f', '#f28a20', '#13b9d1', '#dc4ca8', '#38ad78', '#9580e8'];
    const hash = Array.from(sender.toLocaleUpperCase())
      .reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) | 0, 0);
    return colors[(hash >>> 0) % colors.length];
  }

  function configureSenderAvatar(avatar, sender) {
    avatar.replaceChildren(createElement('span', 'person-avatar-icon'));
    avatar.setAttribute('aria-hidden', 'true');
    avatar.style.backgroundColor = senderColor(sender);
  }

  function visibleMessages(messages) {
    return messages.filter(message => message.origin === 'LOCAL_DEMO');
  }

  async function refreshInbox() {
    const messages = await getAllMessages();
    const list = $('conversationList');
    list.replaceChildren();
    $('conversationListStatus').textContent = '';
    $('conversationListStatus').classList.remove('error');
    $('messagesInboxPage').hidden = Boolean(activeSender);
    $('conversationView').hidden = !activeSender;
    $('messagesHeader').hidden = Boolean(activeSender);

    const grouped = new Map();
    visibleMessages(messages).forEach(message => {
      const conversation = grouped.get(message.sender) || [];
      conversation.push(message);
      grouped.set(message.sender, conversation);
    });

    grouped.forEach((conversation, sender) => {
      const latest = conversation[0];
      const unreadCount = conversation.filter(message => message.unread).length;
      const button = createElement('button', 'conversation-row');
      let longPressTimer;
      let longPressHandled = false;
      button.type = 'button';
      button.classList.toggle('conversation-row-unread', unreadCount > 0);
      button.setAttribute('aria-label', `${sender}, ${conversation.length} demo messages`);
      const avatar = createElement('span', 'conversation-avatar');
      configureSenderAvatar(avatar, sender);
      const details = createElement('span', 'conversation-row-details');
      const heading = createElement('span', 'conversation-row-heading');
      heading.append(createElement('strong', '', sender));
      details.append(
        heading,
        createElement('span', 'conversation-preview', localDemoBody(latest.body)),
      );
      const metadata = createElement('span', 'conversation-row-meta');
      metadata.append(createElement('time', '', formatTime(latest.createdAt)));
      if (unreadCount) metadata.append(createElement('span', 'conversation-unread', String(unreadCount)));
      button.append(avatar, details, metadata);
      button.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        longPressHandled = false;
        longPressTimer = window.setTimeout(() => {
          longPressHandled = true;
          if (!window.confirm(`Delete all local demo messages from ${sender}?`)) return;
          deleteConversation(sender).then(async () => {
            await refreshInbox();
            $('conversationListStatus').textContent = `Conversation with ${sender} deleted.`;
          }).catch(error => {
            console.error('Unable to delete the local demo conversation.', error);
            $('conversationListStatus').textContent = 'Unable to delete this local conversation. Try again.';
            $('conversationListStatus').classList.add('error');
          });
        }, conversationLongPressMs);
      });
      const cancelLongPress = () => {
        window.clearTimeout(longPressTimer);
      };
      button.addEventListener('pointerup', cancelLongPress);
      button.addEventListener('pointerleave', cancelLongPress);
      button.addEventListener('pointercancel', cancelLongPress);
      button.addEventListener('contextmenu', event => event.preventDefault());
      button.addEventListener('click', () => {
        cancelLongPress();
        if (longPressHandled) {
          longPressHandled = false;
          return;
        }
        openConversation(sender);
      });
      list.append(button);
    });

    if (!grouped.size) {
      list.append(createElement('p', 'messages-empty', 'No local demo messages yet. Complete a demo transaction and tap Done.'));
    }
  }

  async function openConversation(sender) {
    activeSender = sender;
    const messages = (await getAllMessages()).filter(message => message.sender === sender);
    await Promise.all(messages.filter(message => message.unread).map(message => {
      message.unread = false;
      return updateMessage(message);
    }));
    const senderLabel = $('conversationSender');
    if (senderLabel) senderLabel.textContent = sender;
    configureSenderAvatar($('conversationAvatar'), sender);
    const conversationTypeLabel = $('conversationTypeLabel');
    if (conversationTypeLabel) conversationTypeLabel.textContent = 'Private local demo conversation';
    $('messagesSettings').hidden = true;
    $('messagesInboxPage').hidden = true;
    $('conversationView').hidden = false;
    await renderConversation();
  }

  async function renderConversation() {
    if (!activeSender) return;
    const messages = (await getAllMessages()).filter(message => message.sender === activeSender);
    const history = $('messageHistory');
    history.replaceChildren();
    const chronologicalMessages = messages.reverse();
    let group = null;
    let previousTimestamp = 0;
    chronologicalMessages.forEach(message => {
      const timestamp = new Date(message.createdAt).getTime();
      if (!group || timestamp - previousTimestamp > messageGroupingWindowMs) {
        group = createElement('div', 'message-group');
        group.append(createElement('time', 'message-group-time', formatConversationTime(message.createdAt)));
        history.append(group);
      }

      const messageRow = createElement('div', 'demo-message-row');
      const bubble = createElement('article', 'demo-message-bubble demo-message-incoming');
      bubble.dataset.messageId = message.id;
      messageRow.append(bubble);
      const [disclaimer, ...bodyLines] = message.body.split('\n');
      const hasDisclaimer = disclaimer.startsWith('LOCAL DEMO') || disclaimer.startsWith('DEMO');
      const body = createElement('p', 'demo-message-body');
      appendMessageBodyHighlights(body, hasDisclaimer ? bodyLines.join('\n') : message.body);
      bubble.append(
        createElement('strong', 'message-test-label',
          ''),
        body
      );
      if (message.transactionType || /m[\s-]?pesa|safaricom/i.test(message.sender)) {
        const attachment = createElement('div', 'demo-message-attachment');
        const logo = createElement('img', 'demo-message-image');
        logo.src = 'assets/safaricom-mpesa-logo.jpeg';
        logo.alt = 'Safaricom M-PESA logo';
        attachment.append(logo, createForwardButton(message));
        bubble.append(attachment);
      } else {
        messageRow.append(createForwardButton(message));
      }
      const detailsButton = createElement('button', 'message-details-button', '');
      detailsButton.type = 'button';
      detailsButton.addEventListener('click', () => showMessageDetails(message));
      bubble.append(detailsButton);
      group.append(messageRow);
      previousTimestamp = timestamp;
    });
    if (!messages.length) history.append(createElement('p', 'messages-empty', 'No demo messages in this conversation yet.'));
    await refreshInbox();
  }

  function appendMessageBodyHighlights(element, text) {
    const highlights = [];
    const dateTimePattern = /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\s+(?:at\s+)?\d{1,2}:\d{2}\s*(?:AM|PM)\b/gi;
    let match;
    while ((match = dateTimePattern.exec(text))) {
      highlights.push({
        start: match.index,
        end: match.index + match[0].length,
        className: 'demo-message-highlight demo-message-date-time'
      });
    }

    const urlPattern = /\bhttps?:?\/\/[^\s]+/gi;
    while ((match = urlPattern.exec(text))) {
      highlights.push({
        start: match.index,
        end: match.index + match[0].length,
        className: 'demo-message-highlight demo-message-url'
      });
    }

    const numberPattern = /\+?\d(?:[\d ()-]*\d)(?:-[A-Z0-9]{1,6})?/gi;
    while ((match = numberPattern.exec(text))) {
      if (match[0].replace(/\D/g, '').length < 6) continue;
      const precedingCharacter = text[match.index - 1];
      const followingCharacter = text[match.index + match[0].length];
      if (/[A-Z0-9]/i.test(precedingCharacter || '') || /[A-Z0-9]/i.test(followingCharacter || '')) continue;
      if (highlights.some(highlight => match.index < highlight.end && match.index + match[0].length > highlight.start)) continue;
      highlights.push({
        start: match.index,
        end: match.index + match[0].length,
        className: 'demo-message-highlight demo-message-number'
      });
    }

    highlights.sort((left, right) => left.start - right.start);
    let position = 0;
    highlights.forEach(highlight => {
      if (highlight.start < position) return;
      element.append(document.createTextNode(text.slice(position, highlight.start)));
      const span = createElement('span', highlight.className, text.slice(highlight.start, highlight.end));
      element.append(span);
      position = highlight.end;
    });
    element.append(document.createTextNode(text.slice(position)));
  }

  function createForwardButton(message) {
    const button = createElement('button', 'message-forward-button');
    button.type = 'button';
    button.setAttribute('aria-label', `Forward message from ${message.sender}`);

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.classList.add('message-forward-icon');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M4 18v-2a6 6 0 0 1 6-6h5m-3-4 4 4-4 4m4-8 4 4-4 4');
    icon.append(path);
    button.append(icon);
    button.addEventListener('click', () => forwardDemoMessage(message));
    return button;
  }

  async function forwardDemoMessage(message) {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${message.sender} demo message`, text: message.body });
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error('Unable to share the local demo message.', error);
        alert('Unable to share this demo message.');
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(message.body);
      alert('Demo message copied. Paste it to forward.');
    } catch (error) {
      console.error('Unable to copy the local demo message for forwarding.', error);
      alert('Unable to forward this demo message. Check clipboard permissions and try again.');
    }
  }

  function showMessageDetails(message) {
    activeMessageId = message.id;
    const content = $('messageDetailsContent');
    content.replaceChildren();
    const rows = [
      ['Sender', message.sender],
      ['Transaction type', message.transactionType],
      ['Transaction ID', message.transactionId],
      ['Amount', `Ksh ${Number(message.amount).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ['Recipient', message.recipient],
      ['Destination', message.destination],
      ['Charges', message.charges],
      ['Date and time', formatDate(message.createdAt)],
      ['Origin', message.origin],
      ['Notification status', message.notificationStatus]
    ];
    rows.forEach(([label, value]) => {
      const row = createElement('p', 'message-detail-row');
      row.append(createElement('strong', '', label), createElement('span', '', String(value)));
      content.append(row);
    });
    $('messageDetailsDialog').showModal();
  }

  function setEditMessageStatus(message, isError = false) {
    const status = $('editMessageStatus');
    status.textContent = message;
    status.classList.toggle('error', isError);
  }

  function localDemoBody(messageBody) {
    const [firstLine, ...bodyLines] = messageBody.split('\n');
    return firstLine.startsWith('LOCAL DEMO') || firstLine.startsWith('DEMO')
      ? bodyLines.join('\n')
      : messageBody;
  }

  function mapTransactionType(type) {
    const name = transactionNames[type];
    if (!name) throw new RangeError(`Unsupported transaction type for demo messages: ${type}`);
    return name;
  }

  function transactionMessage(transaction, sender, createdAt) {
    const typeName = mapTransactionType(transaction.type);
    if (typeof transaction.confirmationMessage !== 'string' || !transaction.confirmationMessage.trim()) {
      throw new Error('Transaction is missing its confirmation message.');
    }
    const recipient = transaction.recipient.trim().toUpperCase();
    const destination = transaction.destination.trim();
    const charges = transaction.type === 'paybill'
      ? 'Ksh 0.00'
      : transaction.fee === null ? 'Ksh 0.00' : `Ksh ${Number(transaction.fee).toFixed(2)}`;
    const body = [
      transaction.confirmationMessage
    ].join('\n');
    return {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      transactionId: transaction.reference,
      sender,
      body,
      transactionType: typeName,
      amount: Number(transaction.amount),
      recipient,
      destination,
      account: transaction.account || '',
      charges,
      createdAt,
      unread: true,
      origin: 'LOCAL_DEMO',
      notificationStatus: 'not-requested'
    };
  }

  async function sendNotification(message) {
    const body = localDemoBody(message.body).trim();
    if (!body) throw new Error('The local demo message has no notification text.');

    const nativeNotifications = window.transactionDemoNativeNotifications
      || window.Capacitor?.Plugins?.LocalNotifications;
    if (nativeNotifications) {
      const permissions = await nativeNotifications.checkPermissions();
      if (permissions.display !== 'granted') return 'permission-not-granted';
      await nativeNotifications.createChannel({
        id: notificationChannelId,
        name: 'Demo messages',
        description: 'Local transaction demo notifications',
        importance: 4
      });
      await nativeNotifications.schedule({
        notifications: [{
          id: Array.from(message.transactionId).reduce((hash, character) =>
            ((hash << 5) - hash + character.charCodeAt(0)) | 0, 0) & 0x7fffffff,
          title: `${message.sender}`,
          body,
          channelId: notificationChannelId,
          extra: { conversation: message.sender }
        }]
      });
      return 'sent';
    }
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission !== 'granted') {
      return Notification.permission === 'denied' ? 'permission-denied' : 'permission-not-granted';
    }

    const registration = await registerServiceWorker();
    const notificationOptions = {
      body,
      tag: `${message.transactionId}`,
      renotify: false,
      icon: './assets/app-192.png',
      badge: './assets/app-192.png',
      data: { conversation: message.sender, origin: '' }
    };
    if (registration) {
      await registration.showNotification(`${message.sender}`, notificationOptions);
    } else {
      const notification = new Notification(`${message.sender}`, notificationOptions);
      notification.onclick = () => {
        window.focus();
        openConversation(message.sender).catch(error => {
          console.error('Unable to open the conversation.', error);
          setStatus('The notification opened, but its conversation could not be displayed.', true);
        });
        notification.close();
      };
    }
    return 'sent';
  }

  async function createLocalDemoMessage(transaction) {
    if (!settings.automaticDemoSms) return;
    if (!saveSettings()) return;

    const createdAt = new Date().toISOString();
    const message = transactionMessage(transaction, settings.demoSenderName, createdAt);
    const result = await addMessage(message);
    if (!result.inserted) {
      await refreshInbox();
      setStatus('This transaction already has a local demo message. No duplicate was created.');
      return;
    }

    try {
      message.notificationStatus = await sendNotification(message);
      await updateMessage(message);
    } catch (error) {
      message.notificationStatus = 'failed';
      await updateMessage(message);
      console.error('Unable to display a local demo notification.', error);
      setStatus('The demo message was saved, but its notification failed. Check notification permission and try a supported browser.', true);
    }
    await refreshInbox();
    if (message.notificationStatus !== 'failed') {
      const statusText = message.notificationStatus === 'sent'
        ? 'Local demo message saved and a demo notification was displayed.'
        : message.notificationStatus === 'permission-denied'
          ? 'Local demo message saved. Notifications are blocked in browser settings.'
          : message.notificationStatus === 'unsupported'
            ? 'Local demo message saved. This browser does not support notifications.'
            : 'Local demo message saved. Enable notifications to receive alerts.';
      setStatus(statusText);
    }
  }

  async function enableNotifications() {
    const nativeNotifications = window.transactionDemoNativeNotifications
      || window.Capacitor?.Plugins?.LocalNotifications;
    if (nativeNotifications) {
      try {
        const permission = await nativeNotifications.requestPermissions();
        if (permission.display === 'granted') {
          setStatus('Demo notifications are enabled for future local test messages.');
        } else {
          setStatus('Notification permission was not granted. Demo messages will still be saved locally.', true);
        }
      } catch (error) {
        console.error('Unable to request native notification permission.', error);
        setStatus('Unable to enable Android notifications. Check app notification settings.', true);
      }
      return;
    }
    if (!('Notification' in window)) {
      setStatus('This browser does not support notifications. Demo messages will still be saved locally.', true);
      return;
    }
    if (!window.isSecureContext) {
      setStatus('Notifications require HTTPS or localhost. Demo messages can still be saved locally.', true);
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        await registerServiceWorker();
        setStatus('Demo notifications are enabled for future local test messages.');
      } else {
        setStatus('Notification permission was not granted. Demo messages will still be saved locally.', true);
      }
    } catch (error) {
      console.error('Unable to request notification permission.', error);
      setStatus('Unable to enable notifications. Check browser and device notification settings.', true);
    }
  }

  $('openMessagesButton').addEventListener('click', () => {
    activeSender = '';
    $('messagesSettings').hidden = true;
    if (window.showTransactionDemoScreen) window.showTransactionDemoScreen('messagesScreen');
    else {
      document.querySelectorAll('main').forEach(screen => { screen.hidden = screen.id !== 'messagesScreen'; });
    }
    refreshInbox().catch(error => {
      console.error('Unable to load the local demo inbox.', error);
      setStatus(error.message, true);
    });
  });
  $('messagesBackButton').addEventListener('click', () => {
    activeSender = '';
    $('messagesSettings').hidden = true;
    $('messagesHeader').hidden = false;
    if (window.showTransactionDemoScreen) window.showTransactionDemoScreen('dashboard');
  });
  $('conversationBackButton').addEventListener('click', () => {
    activeSender = '';
    refreshInbox().catch(error => {
      console.error('Unable to return to the message list.', error);
      setStatus(error.message, true);
    });
  });
  $('messagesSettingsButton').addEventListener('click', () => {
    $('messagesSettings').hidden = !$('messagesSettings').hidden;
  });
  $('automaticDemoSms').addEventListener('change', saveSettings);
  $('demoSenderName').addEventListener('change', saveSettings);
  $('enableDemoNotifications').addEventListener('click', enableNotifications);
  $('editMessageButton').addEventListener('click', async () => {
    try {
      const message = (await getAllMessages()).find(item => item.id === activeMessageId);
      if (!message || message.origin !== 'LOCAL_DEMO') {
        throw new Error('Only locally generated demo messages can be edited.');
      }
      $('editMessageBody').value = localDemoBody(message.body);
      setEditMessageStatus("Only this device's local demo message will be changed.");
      $('editMessageDialog').showModal();
    } catch (error) {
      console.error('Unable to open the local demo message editor.', error);
      setStatus(error.message, true);
    }
  });
  $('cancelEditMessageButton').addEventListener('click', () => {
    $('editMessageDialog').close();
  });
  $('editMessageForm').addEventListener('submit', async event => {
    event.preventDefault();
    const body = $('editMessageBody').value;
    if (!body.trim()) {
      setEditMessageStatus('Message text cannot be empty.', true);
      $('editMessageBody').focus();
      return;
    }

    $('saveEditMessageButton').disabled = true;
    try {
      const message = (await getAllMessages()).find(item => item.id === activeMessageId);
      if (!message || message.origin !== 'LOCAL_DEMO') {
        throw new Error('Only locally generated demo messages can be edited.');
      }
      message.body = `LOCAL DEMO — NOT A REAL PAYMENT OR SMS\n${body}`;
      await updateMessage(message);
      $('editMessageDialog').close();
      $('messageDetailsDialog').close();
      await renderConversation();
      setStatus('Local demo message updated on this device only.');
    } catch (error) {
      console.error('Unable to save the local demo message edit.', error);
      setEditMessageStatus('Unable to save this local edit. Try again.', true);
    } finally {
      $('saveEditMessageButton').disabled = false;
    }
  });
  $('copyMessageButton').addEventListener('click', async () => {
    try {
      const message = (await getAllMessages()).find(item => item.id === activeMessageId);
      if (!message) throw new Error('This message is no longer available.');
      await navigator.clipboard.writeText(message.body);
      setStatus('Demo message copied.');
    } catch (error) {
      console.error('Unable to copy the demo message.', error);
      setStatus('Unable to copy this message. Check clipboard permission and try again.', true);
    }
  });
  $('deleteMessageButton').addEventListener('click', async () => {
    try {
      await deleteMessage(activeMessageId);
      $('messageDetailsDialog').close();
      setStatus('Local demo message deleted.');
      await renderConversation();
    } catch (error) {
      console.error('Unable to delete the demo message.', error);
      setStatus('Unable to delete this local message.', true);
    }
  });
  $('messageDetailsDialog').addEventListener('close', () => { activeMessageId = ''; });
  const nativeNotifications = window.transactionDemoNativeNotifications
    || window.Capacitor?.Plugins?.LocalNotifications;
  if (nativeNotifications) {
    nativeNotifications.addListener('localNotificationActionPerformed', event => {
      const sender = event.notification && event.notification.extra
        && event.notification.extra.conversation;
      if (!sender) return;
      activeSender = '';
      if (window.showTransactionDemoScreen) window.showTransactionDemoScreen('messagesScreen');
      openConversation(sender).catch(error => {
        console.error('Unable to open the Android demo conversation.', error);
        setStatus('Unable to open the conversation from this notification.', true);
      });
    }).catch(error => {
      console.error('Unable to register Android notification tap handling.', error);
      setStatus('Android notifications are available, but notification taps may not open conversations.', true);
    });
  }
  window.addEventListener('transactiondemo:done', event => {
    createLocalDemoMessage(event.detail).catch(error => {
      console.error('Unable to generate a local demo message.', error);
      setStatus(`The demo message could not be saved: ${error.message}`, true);
    });
  });

  loadSettings();
  registerServiceWorker();
  database().then(seedSampleMessages).then(refreshInbox).catch(error => {
    console.error('Unable to initialize the local demo inbox.', error);
    setStatus(error.message, true);
  });

  const notificationConversation = new URLSearchParams(location.search).get('demoConversation');
  if (notificationConversation) {
    database().then(async () => {
      if (window.showTransactionDemoScreen) window.showTransactionDemoScreen('messagesScreen');
      await openConversation(notificationConversation);
      const url = new URL(location.href);
      url.searchParams.delete('demoConversation');
      history.replaceState(null, '', url);
    }).catch(error => {
      console.error('Unable to open the demo conversation from its notification.', error);
      setStatus('Unable to open the conversation from this notification.', true);
    });
  }
})();
