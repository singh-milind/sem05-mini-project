(function(){
  "use strict";

  /* ---------- Mobile navigation ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var mobileNav = document.getElementById('mobileNav');

  function openNav(){
    closeProfile();
    mobileNav.setAttribute('data-open', 'true');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeNav(){
    mobileNav.setAttribute('data-open', 'false');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  menuToggle.addEventListener('click', openNav);
  document.querySelectorAll('[data-close-nav]').forEach(function(el){
    el.addEventListener('click', closeNav);
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape') closeNav();
  });

  /* ---------- Smooth scroll for in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function(link){
    link.addEventListener('click', function(e){
      var id = link.getAttribute('href').slice(1);
      if(!id) return;
      var target = document.getElementById(id);
      if(target){
        e.preventDefault();
        if(id === 'page-top'){
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Event section navigation ---------- */
  var sectionLinks = document.querySelectorAll('[data-event-section]');
  if('IntersectionObserver' in window){
    var sectionObserver = new IntersectionObserver(function(entries){
      var activeEntry = entries.filter(function(entry){ return entry.isIntersecting; })
        .sort(function(a, b){ return a.boundingClientRect.top - b.boundingClientRect.top; })[0];
      if(!activeEntry) return;

      sectionLinks.forEach(function(link){
        var isActive = link.getAttribute('href') === '#' + activeEntry.target.id;
        if(isActive){
          link.setAttribute('aria-current', 'location');
        }else{
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-18% 0px -72% 0px' });

    sectionLinks.forEach(function(link){
      var section = document.querySelector(link.getAttribute('href'));
      if(section) sectionObserver.observe(section);
    });
  }

  /* ---------- Ticket selection ---------- */
  var ticketCards = Array.prototype.slice.call(document.querySelectorAll('[data-ticket-card]'));
  var ticketSummary = document.getElementById('ticketSummary');
  var mobileCtaLabel = document.getElementById('mobileCtaLabel');
  var mobileCtaPrice = document.getElementById('mobileCtaPrice');
  var mobileCtaButton = document.getElementById('mobileCtaButton');
  var profileToggle = document.getElementById('profileToggle');
  var profilePanel = document.getElementById('profilePanel');
  var profileClose = document.getElementById('profileClose');

  function openProfile(){
    profilePanel.setAttribute('data-open', 'true');
    profileToggle.setAttribute('aria-expanded', 'true');
    profileClose.focus();
  }

  function closeProfile(restoreFocus){
    profilePanel.setAttribute('data-open', 'false');
    profileToggle.setAttribute('aria-expanded', 'false');
    if(restoreFocus) profileToggle.focus();
  }

  profileToggle.addEventListener('click', function(){
    if(profilePanel.getAttribute('data-open') === 'true'){
      closeProfile(false);
    }else{
      openProfile();
    }
  });
  profileClose.addEventListener('click', function(){
    closeProfile(true);
  });
  profilePanel.querySelectorAll('a[href^="#"]').forEach(function(link){
    link.addEventListener('click', function(){ closeProfile(false); });
  });
  document.addEventListener('click', function(e){
    if(profilePanel.getAttribute('data-open') === 'true' &&
      !profilePanel.contains(e.target) && !profileToggle.contains(e.target)){
      closeProfile(false);
    }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && profilePanel.getAttribute('data-open') === 'true'){
      closeProfile(true);
    }
  });

  function formatRupees(amount){
    return '\u20b9' + amount.toLocaleString('en-IN');
  }

  function setTicketQuantity(card, quantity){
    var nextQuantity = Math.max(0, quantity);
    var addButton = card.querySelector('[data-select-ticket]');
    var quantityControls = card.querySelector('.ticket-quantity');
    var quantityOutput = card.querySelector('[data-ticket-quantity]');
    var ticketName = card.querySelector('[data-ticket-name]').textContent.trim();

    card.setAttribute('data-quantity', String(nextQuantity));
    quantityOutput.textContent = String(nextQuantity);
    quantityControls.hidden = nextQuantity === 0;
    card.classList.toggle('is-selected', nextQuantity > 0);
    addButton.textContent = nextQuantity > 0 ? 'Add another' : 'Add to selection';
    addButton.setAttribute('aria-label',
      (nextQuantity > 0 ? 'Add another ' : 'Add ') + ticketName + ' pass');
    updateTicketSummary();
  }

  function updateTicketSummary(){
    var totalCount = 0;
    var totalPrice = 0;

    ticketCards.forEach(function(card){
      var quantity = Number(card.getAttribute('data-quantity')) || 0;
      totalCount += quantity;
      totalPrice += quantity * Number(card.getAttribute('data-ticket-price'));
    });

    ticketSummary.hidden = totalCount === 0;
    document.getElementById('ticketSelectionCount').textContent =
      totalCount + (totalCount === 1 ? ' pass' : ' passes');
    document.getElementById('ticketSelectionTotal').textContent = formatRupees(totalPrice);
    document.getElementById('profileTicketCount').textContent = String(totalCount);
    document.getElementById('profileTicketTotal').textContent = formatRupees(totalPrice);

    mobileCtaLabel.textContent = totalCount ? 'Estimated total' : 'Tickets from';
    mobileCtaPrice.textContent = totalCount ? formatRupees(totalPrice) : '\u20b92,999';
    mobileCtaButton.textContent = totalCount ? 'Review tickets' : 'Book Tickets';
  }

  ticketCards.forEach(function(card){
    var addButton = card.querySelector('[data-select-ticket]');
    var quantityControls = card.querySelector('.ticket-quantity');
    card.setAttribute('data-quantity', '0');

    addButton.addEventListener('click', function(){
      setTicketQuantity(card, Number(card.getAttribute('data-quantity')) + 1);
    });
    quantityControls.querySelectorAll('[data-quantity-step]').forEach(function(button){
      button.addEventListener('click', function(){
        setTicketQuantity(card, Number(card.getAttribute('data-quantity')) +
          Number(button.getAttribute('data-quantity-step')));
      });
    });
  });

  document.getElementById('clearTicketSelection').addEventListener('click', function(){
    ticketCards.forEach(function(card){
      setTicketQuantity(card, 0);
    });
  });

  /* ---------- Event countdown and sharing ---------- */
  var countdownDate = new Date('2026-12-18T16:00:00+05:30').getTime();
  var countdownMessage = document.getElementById('countdownMessage');
  var countdownTimer;

  function updateCountdown(){
    var remaining = countdownDate - Date.now();
    if(remaining <= 0){
      countdownMessage.textContent = 'The festival is live!';
      document.getElementById('eventCountdown').hidden = true;
      window.clearInterval(countdownTimer);
      return;
    }

    var seconds = Math.floor(remaining / 1000);
    document.getElementById('countdownDays').textContent = Math.floor(seconds / 86400);
    document.getElementById('countdownHours').textContent = Math.floor((seconds % 86400) / 3600);
    document.getElementById('countdownMinutes').textContent = Math.floor((seconds % 3600) / 60);
    document.getElementById('countdownSeconds').textContent = seconds % 60;
  }

  updateCountdown();
  countdownTimer = window.setInterval(updateCountdown, 1000);

  var saveEvent = document.getElementById('saveEvent');
  var eventFeedback = document.getElementById('eventFeedback');
  var savedEventKey = 'eventyatra-sunburn-goa-2026-saved';

  function updateSaveButton(isSaved){
    saveEvent.setAttribute('aria-pressed', String(isSaved));
    saveEvent.querySelector('span').textContent = isSaved ? 'Saved to your events' : 'Save event';
    document.getElementById('profileSavedState').textContent = isSaved ? 'Saved' : 'Not saved';
  }

  try{
    updateSaveButton(window.localStorage.getItem(savedEventKey) === 'true');
  }catch(error){
    console.error('Unable to read saved event preference.', error);
    document.getElementById('profileSavedState').textContent = 'Unavailable';
  }

  saveEvent.addEventListener('click', function(){
    var isSaved = saveEvent.getAttribute('aria-pressed') !== 'true';
    try{
      window.localStorage.setItem(savedEventKey, String(isSaved));
      updateSaveButton(isSaved);
      eventFeedback.textContent = isSaved ? 'Event saved on this device.' : 'Event removed from your saved events.';
    }catch(error){
      console.error('Unable to save event preference.', error);
      eventFeedback.textContent = 'Could not save this event on your device.';
    }
  });

  document.getElementById('shareEvent').addEventListener('click', async function(){
    var shareData = {
      title: 'Sunburn Goa 2026',
      text: 'Join me at Sunburn Goa 2026 on 18 December at Vagator Beach.',
      url: window.location.href
    };

    if(navigator.share){
      try{
        await navigator.share(shareData);
        eventFeedback.textContent = 'Event shared.';
      }catch(error){
        if(error.name !== 'AbortError'){
          console.error('Unable to share event.', error);
          eventFeedback.textContent = 'Could not share this event.';
        }
      }
      return;
    }

    if(navigator.clipboard && window.isSecureContext){
      try{
        await navigator.clipboard.writeText(shareData.url);
        eventFeedback.textContent = 'Event link copied to clipboard.';
      }catch(error){
        console.error('Unable to copy event link.', error);
        eventFeedback.textContent = 'Could not copy the event link.';
      }
      return;
    }

    eventFeedback.textContent = 'Copy this link to share: ' + shareData.url;
  });

  document.getElementById('addToCalendar').addEventListener('click', function(){
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    var calendarLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventYatra//Sunburn Goa 2026//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:sunburn-goa-2026@eventyatra.local',
      'DTSTAMP:' + stamp,
      'DTSTART:20261218T103000Z',
      'DTEND:20261218T183000Z',
      'SUMMARY:Sunburn Goa 2026',
      'LOCATION:Vagator Beach\\, North Goa',
      'DESCRIPTION:Festival gates open at 2:30 PM. Event starts at 4:00 PM.',
      'END:VEVENT',
      'END:VCALENDAR'
    ];
    var calendarFile = new Blob([calendarLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var downloadLink = document.createElement('a');
    var calendarUrl = URL.createObjectURL(calendarFile);
    downloadLink.href = calendarUrl;
    downloadLink.download = 'sunburn-goa-2026.ics';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(function(){ URL.revokeObjectURL(calendarUrl); }, 1000);
    eventFeedback.textContent = 'Calendar invite downloaded.';
  });

  /* ---------- Lightbox gallery ---------- */
  var galleryImages = [
    {
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCl4NWuWt-6VTMy_dZbNM-a9TxADwsRvfRBMp15keTxlXUeOFAxmgODNGRuFcFb04X6KIqzjQVrPtysdIpSw_yPFd_nP3ykGBrlLlTwWFQOMKi3hxjc-McT0NXR4pG2AgS7IOntcW2ePiXWCa0923FTCKqJz0bIrpK_HcS2fSCFIP7FtEU5so9NMFQnGYIJ2Kk0uynVqyV4CWHwcBopIrero1etulPXojCiiBuOYhs7t4vdRDyskEkP',
      caption: 'The 2026 Solaris Sun-Arena mainstage at dusk'
    },
    {
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMnFH2X18WZ06NE40lg-PI4-pHjKaPlw_dz_zEaXQh3yu_wRZ4NHCVzuS6ZJSgxGODNXzBnKhP0ve9XpTr-aWlEt6Qt5Tcq59OQYDBrvmRxDSSGGVx-qvs7aYTj9ojcsrEoonjZQXNa-5lq2NwyDXfTCBBXS5sgipS5J6EiG4pTdN1MsatHw5soehfJj6MwjDMmyJU_iKtF6yxq22YUCdLtvl7UmqM5n66MkmSytvneA4YOD5ryblC',
      caption: 'Laser and light show over the crowd at Vagator Beach'
    },
    {
      src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4weevEKirEfvXQtoJkITu8ojFei9SMOv2aYnZVOWrCzSf8UKVsgVf0X75Iq6YDwB9d8oExrlH59aJq0r98_Wv1QihuPkXVZBvijdGSCoRKLgxPf5d2MSec0kGtno_16i9zH0PwdHrJpSM7jSCyW9JKoeEU2slms60CbstVmVpLa4xH8ZgPoIGHn8I4yjgCdT9jJZGicKmBxdylRsSbIij0aFkgd9GaDE2RImhYV_CHV-tfnDjrShC',
      caption: 'Vagator Beach Arena — the festival venue'
    }
  ];

  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxCount = document.getElementById('lightboxCount');
  var currentIndex = 0;

  function renderLightbox(){
    var item = galleryImages[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxCaption.textContent = item.caption;
    lightboxCount.textContent = (currentIndex + 1) + ' of ' + galleryImages.length;
  }

  function openLightbox(index){
    currentIndex = index || 0;
    renderLightbox();
    lightbox.setAttribute('data-open', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox(){
    lightbox.setAttribute('data-open', 'false');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-gallery-index]').forEach(function(button){
    button.addEventListener('click', function(){
      openLightbox(Number(button.getAttribute('data-gallery-index')));
    });
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxNext').addEventListener('click', function(){
    currentIndex = (currentIndex + 1) % galleryImages.length;
    renderLightbox();
  });
  document.getElementById('lightboxPrev').addEventListener('click', function(){
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    renderLightbox();
  });
  lightbox.addEventListener('click', function(e){
    if(e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function(e){
    if(lightbox.getAttribute('data-open') !== 'true') return;
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowRight') document.getElementById('lightboxNext').click();
    if(e.key === 'ArrowLeft') document.getElementById('lightboxPrev').click();
  });

})();
