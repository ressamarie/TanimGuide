/* =====================================================

   JQUERY FEATURES  (Requirement C: JavaScript and jQuery)
   Made by: Enoc — Sow Right

   This file adds 5 interactive features with jQuery:

     1. FEATURED CAROUSEL   : image slideshow with arrows, dots,
                              auto-play and keyboard control
     2. FAQ ACCORDION       : click a question to show/hide its answer
     3. FORM VALIDATION     : "Ask a gardener" form checks every field
                              before it sends, with a live character counter
     4. LIVE RESULT COUNTER : shows how many plants match the search/filter
     5. BACK-TO-TOP BUTTON  : appears after scrolling, glides back up

   It loads AFTER script.js, so it can use PLANTS (the plant data)
   and openGuide() (the popup) from that file.

   ===================================================== */

$(function(){   // $(function(){ ... }) = run this code once the page is ready


 // If the visitor's device asks for less motion, turn off jQuery animations
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduceMotion){ $.fx.off=true; }




 /* =====================================================

    FEATURE 1. FEATURED CAROUSEL (image slideshow)

    ===================================================== */

 const $track=$('#cTrack');
 const $dots=$('#cDots');
 let current=0;          // index of the slide on screen
 let timer=null;         // auto-play timer
 const DELAY=5000;       // 5 seconds per slide


 // 1a. Build one slide and one dot for every plant in PLANTS
 $.each(PLANTS,function(i,p){

  const $slide=$(`
   <div class="c-slide" role="group" aria-roledescription="slide" aria-label="${i+1} of ${PLANTS.length}">
    <img src="${p.image}" alt="${p.name}">
    <div class="c-caption">
     <span class="c-type">${p.type}</span>
     <h3>${p.emoji} ${p.name}</h3>
     <p>${p.intro}</p>
     <div class="c-facts">
      <span>☀ ${p.sun}</span>
      <span>⏱ ${p.days}</span>
      <span>↔ ${p.space} apart</span>
     </div>
     <button class="c-open">Read the full guide</button>
    </div>
   </div>
  `);

  // Open the standalone guide page for this plant
  $slide.find('.c-open').on('click',function(){ openGuide(p); });

  $track.append($slide);

  $dots.append(`<button class="c-dot" aria-label="Show ${p.name}"></button>`);

 });


 const $slides=$track.children('.c-slide');
 const $dotBtns=$dots.children('.c-dot');


 // 1b. Show slide number n (fades the old one out, the new one in)
 function goTo(n){

  n=(n+$slides.length)%$slides.length;          // wraps around: after the last comes the first

  if(n===current && $slides.eq(n).is(':visible')) return;

  $slides.eq(current).stop(true,true).fadeOut(400);
  $slides.eq(n).stop(true,true).fadeIn(400);

  $dotBtns.removeClass('active').attr('aria-current','false');
  $dotBtns.eq(n).addClass('active').attr('aria-current','true');

  current=n;

 }


 // 1c. Auto-play: move to the next slide every 5 seconds
 function startAuto(){
  if(reduceMotion) return;
  stopAuto();
  timer=setInterval(function(){ goTo(current+1); },DELAY);
 }

 function stopAuto(){ clearInterval(timer); }


 // 1d. Controls
 $('#cNext').on('click',function(){ goTo(current+1); startAuto(); });
 $('#cPrev').on('click',function(){ goTo(current-1); startAuto(); });

 $dots.on('click','.c-dot',function(){ goTo($(this).index()); startAuto(); });

 // Pause while the mouse is over the carousel or a button inside it has focus
 $('#carousel')
  .on('mouseenter focusin',stopAuto)
  .on('mouseleave focusout',startAuto)
  .attr('tabindex','0')
  .on('keydown',function(e){                       // left / right arrow keys
   if(e.key==='ArrowRight'){ goTo(current+1); }
   if(e.key==='ArrowLeft'){ goTo(current-1); }
  });


 // 1e. Start: show the first slide only
 $slides.hide().eq(0).show();
 $dotBtns.eq(0).addClass('active').attr('aria-current','true');
 startAuto();




 /* =====================================================

    FEATURE 2. FAQ ACCORDION (show/hide content)

    ===================================================== */

 $('.acc-a').hide();                               // all answers start closed

 $('#accordion').on('click','.acc-q',function(){

  const $q=$(this);
  const $a=$q.next('.acc-a');
  const isOpen=$q.hasClass('open');

  // close every other answer first, so only one is open at a time
  $('.acc-q').not($q).removeClass('open').attr('aria-expanded','false');
  $('.acc-a').not($a).slideUp(250);

  // then open or close the one that was clicked
  $q.toggleClass('open',!isOpen).attr('aria-expanded',String(!isOpen));
  $a.stop(true,true).slideToggle(250);

 });




 /* =====================================================

    FEATURE 3. FORM VALIDATION ("Ask a gardener")

    ===================================================== */

 const $form=$('#askForm');
 const $msg=$('#fMsg');
 const MAX=300;


 // 3a. Fill the plant dropdown from PLANTS (dynamic content)
 $.each(PLANTS,function(i,p){
  $('#fPlant').append(`<option value="${p.name}">${p.emoji} ${p.name}</option>`);
 });


 // 3b. The rules: each one returns an error message, or "" if the value is fine
 const rules={

  fName:function(v){
   if(v==='') return 'Please enter your name.';
   if(v.length<2) return 'Your name should be at least 2 letters.';
   if(!/^[A-Za-zÀ-ÿñÑ .'-]+$/.test(v)) return 'Use letters only (spaces, dots and dashes are fine).';
   return '';
  },

  fEmail:function(v){
   if(v==='') return 'Please enter your email.';
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email, like juan@email.com.';
   return '';
  },

  fPlant:function(v){
   return v==='' ? 'Choose the plant your question is about.' : '';
  },

  fMsg:function(v){
   if(v==='') return 'Please type your question.';
   if(v.length<15) return 'Add a bit more detail (at least 15 characters).';
   return '';
  }

 };


 // 3c. Check one field, show or clear its error message, return true if valid
 function check($field){

  const error=rules[$field.attr('id')]($.trim($field.val()));
  const $box=$field.closest('.field');

  $box.toggleClass('invalid',error!=='').toggleClass('valid',error==='');
  $box.find('.err').text(error);
  $field.attr('aria-invalid',error!=='');

  return error==='';

 }


 // 3d. Check a field when the user leaves it, and re-check while they fix it
 $form.on('blur change','input, select, textarea',function(){
  check($(this));
 });

 $form.on('input','input, textarea',function(){
  if($(this).closest('.field').hasClass('invalid')) check($(this));
 });


 // 3e. Live character counter for the question box
 $msg.on('input',function(){
  const n=$(this).val().length;
  $('#chars').text(n+' / '+MAX).toggleClass('near',n>=MAX-30);
 });


 // 3f. On submit: check everything; stop if anything is wrong
 $form.on('submit',function(e){

  e.preventDefault();                               // stay on the page

  let allGood=true;

  $form.find('input, select, textarea').each(function(){
   if(!check($(this))) allGood=false;
  });

  if(!allGood){
   $form.find('.invalid').first().find('input, select, textarea').trigger('focus');
   $form.addClass('shake');
   setTimeout(function(){ $form.removeClass('shake'); },400);
   return;
  }

  // All fields valid: hide the form and show a thank-you message
  const name=$.trim($('#fName').val()).split(' ')[0];
  const plant=$('#fPlant').val();

  $('#thanks')
   .html(`<h3>Thanks, ${$('<b>').text(name).html()}! 🌱</h3>
          <p>Your question about <b>${plant}</b> is ready. This demo form does not send email.</p>
          <button type="button" class="send" id="again">Ask another question</button>`);

  $form.slideUp(300,function(){
   $('#thanks').removeAttr('hidden').hide().fadeIn(300);
  });

 });


 // 3g. "Ask another question" clears the form and shows it again
 $(document).on('click','#again',function(){

  $form[0].reset();
  $form.find('.field').removeClass('valid invalid');
  $form.find('.err').text('');
  $('#chars').text('0 / '+MAX).removeClass('near');

  $('#thanks').fadeOut(200,function(){
   $(this).attr('hidden',true);
   $form.slideDown(300);
   $('#fName').trigger('focus');
  });

 });




 /* =====================================================

    FEATURE 4. LIVE RESULT COUNTER (dynamic content update)

    Runs after script.js redraws the cards, so the number
    always matches what is on screen.

    ===================================================== */

 function updateCount(){

  const shown=$('#grid .plant').length;
  const total=PLANTS.length;
  const type=$('#chips .chip[aria-pressed="true"]').text();
  const term=$.trim($('#q').val());

  let text='Showing <b>'+shown+'</b> of '+total+' plants';
  if(type && type!=='All') text+=' · type: <b>'+type+'</b>';
  if(term) text+=' · search: <b>"'+$('<i>').text(term).html()+'"</b>';

  $('#count').html(text);

  // small pop so the user notices the number changed
  $('#count').stop(true,true).css('opacity',.35).animate({opacity:1},250);

 }

 $('#q').on('input',updateCount);                    // while typing in the search bar
 $('#chips').on('click','.chip',updateCount);         // when a filter chip is clicked
 updateCount();                                       // once on page load




 /* =====================================================

    FEATURE 5. BACK-TO-TOP BUTTON (interactive button)

    ===================================================== */

 const $top=$('#toTop');

 $(window).on('scroll',function(){
  if($(this).scrollTop()>500){ $top.fadeIn(200); }
  else{ $top.fadeOut(200); }
 });

 $top.on('click',function(){
  $('html').css('scroll-behavior','auto');            // let jQuery handle the smooth scroll
  $('html, body').animate({scrollTop:0},600,function(){
   $('html').css('scroll-behavior','');
  });
 });

});


