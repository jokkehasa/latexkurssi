// showing and hiding navigation menu

function openNavMenu() {
  $(".navbar").addClass("navbaropen");
}

function closeNavMenu() {
  $(".navbar").removeClass("navbaropen");
}

// showing and hiding parts of example

var PIILOKOODI_CLASS = "piilokoodi";
var START_EX = "% esimerkin alku";
var END_EX = "% esimerkin loppu";

function addDivToHide(example) {
  var startIndex = example.indexOf(START_EX) + START_EX.length + 1;
  var endIndex = example.indexOf(END_EX);

  return "<pre class=" + PIILOKOODI_CLASS + "><code class='language-latex'>"
      + example.substring(0, startIndex)
      + "</code></pre>"
      + "<pre><code class='language-latex'>"
      + example.substring(startIndex, endIndex)
      + "</code></pre>"
      + "<pre class=" + PIILOKOODI_CLASS + "><code class='language-latex'>"
      + example.substring(endIndex)
      + "</code></pre>";
}

// extracting question from code

var START_Q = "% tehtävänanto alkaa";
var END_Q = "% tehtävänanto päättyy";

function splitQuestionCode(code) {
  var startIndex = code.indexOf(START_Q);
  var endIndex = code.indexOf(END_Q);
  var questionText = code.substring(startIndex + START_Q.length + 1, endIndex);

  return { question: questionText,
           stripped: "<pre><code class='language-latex'>"
           + code.substring(0, startIndex - 1)
           + "</code></pre>"
           + "<pre class=" + PIILOKOODI_CLASS + "><code class='language-latex'>"
           + START_Q + "\n"
           + questionText
           + END_Q
           + "</code></pre>"
           + "<pre><code class='language-latex'>"
           + code.substring(endIndex + END_Q.length + 1)
           + "</code></pre>" };
}

// fixing encodeURIComponent to encode single quotes

function enhancedEncodeURIComponent(data) {
  return encodeURIComponent(data).replace(/'/g, "%27")
}

// building the page
$(document).ready(function() {

  // eteen ja taakse navigointi
  $("section:first").before($("<nav></nav>").addClass("eteentaakse"));
  $("section:not('.tehtavat'):last").after($("<nav></nav>").addClass("eteentaakse"));
  // $("section:last").after($("<nav></nav>").addClass("eteentaakse"));

  // navigointipalkit, pääotsikko ja sivun title

  $("article").prepend("<h1></h1>");

  var navbutton = "<div id='navmenubtn'><a href='javascript:void(0)' onclick='openNavMenu()'>☰</a></div>";
  var closebutton = "<li id='navclosebtn'><a href='javascript:void(0)' onclick='closeNavMenu()'>×</a></li>";

  var navbar = $("<nav></nav>").addClass("navbar").load("sivustonrakenne.html", function() {
    $(this).find("ul").prepend(closebutton);

    // eteen-taakse-linkit, otsikko ja tehtävien zip-tiedosto
    // (tehtävä navigointimenun lataamisen jälkeen koska käytetään sen tietoja)
    $("article").each(function() {
      var pageId = $(this).attr("id");

      // eteen-taakse-linkit
      var thisitem = $("#" + pageId + "_item");

      if (thisitem.is($(":not(.ekasivu)")))
        var taakselinkki = $("<a></a>").addClass("taakse")
          .attr("href", thisitem.prev().find("a").attr("href"))
          .html("Edellinen luku")
          .attr("title", thisitem.prev().text());

      if (thisitem.is($(":not(.viimsivu)")))
        var eteenlinkki = $("<a></a>").addClass("eteen")
          .attr("href", thisitem.next().find("a").attr("href"))
          .html("Seuraava")
          .attr("title", thisitem.next().text());

      // otsikko
      var sivunOtsikko = thisitem.text();
      document.title = document.title + ": " + sivunOtsikko;
      $(this).find("h1").text( sivunOtsikko );
      $(".eteentaakse").append(taakselinkki, eteenlinkki);

      // tehtävien zip-tiedosto
      $(".tehtava:first-of-type").before("<p>(<a href=tehtavat/" + pageId + "_tehtavat.zip>Lataa kaikki osion tehtävät zip-tiedostona</a>)</p>");
    });
  });

  $("body").prepend(navbutton, navbar);

  // ohjeen nimi ja tekijätiedot

  $("article").prepend(
    $("<p></p>").addClass("tekijatiedot").html("Latex-pikakurssi, Jokke Häsä, Helsingin yliopisto") );

  // huomautukset

  var addTableAndIcon = function(tableText, iconSrc, longDesc) {
    return "<table class='tyylitable'><tr><th><img src='" + iconSrc + "' alt='Huom!' longdesc='" + longDesc + "'><td>" + tableText + "</table>";
  }

  $(".tyylihuom").html(function(i, origText) {
    return addTableAndIcon(origText, "QuillIcon.png", "https://icons8.com/web-app/2563/quill-with-ink");
  });

  $(".enghuom").html(function(i, origText) {
    return addTableAndIcon(origText, "UKIcon.png", "http://www.icondrawer.com/");
  });

 // esimerkit
  $(".esimerkki").append("<h3>Esimerkki</h3>")

  .append("<div class='esimkoodikehys'><div class='esimkoodi'></div></div>")

  .append("<div class='esimladottu'></div>")

  .each(function() {
    var elem = $(this);
    var esim_id = $(this).attr("id");

    $.get("esimerkit/" + esim_id + ".tex", function(data) {

      elem.find(".esimkoodikehys").append("<div class='naytakokobutton'><a href='javascript:void(0)' onclick=$('#" + esim_id + "').find('." + PIILOKOODI_CLASS + "').toggle('slow')>&#8943;</a></div>")

      .find(".esimkoodi").html( addDivToHide(data) )

      .find("code").each(function() {
        Prism.highlightElement(this);
      });

      elem.find(".esimladottu").html("<img src='esimerkit/" + esim_id + ".png' alt='Esimerkki ladottuna'>");

      elem.append("<form action='https://www.overleaf.com/docs' method='post' target='_blank'><input type='hidden' name='encoded_snip' value='" + enhancedEncodeURIComponent( data ) + "'><input type='submit' class='esimbutton' value='Avaa Overleafissa'><input type='hidden' name='splash' value='none'></form>")

      .append("<button type='button' class='esimbutton' onclick=window.open('esimerkit/" + esim_id + ".tex')>Lataa tiedostona</button>");

    }, "text");
  });

 // tehtävät

 $(".tehtavat").prepend("<h2>Tehtäviä</h2>");

 $(".tehtava").append("<h3>Tehtävä</h3>")

  .append("<div class='tehtkoodi'></div>")

  .append("<div class='tehtratkaisu'><pre><code class='language-latex'></code></pre></div>")

  .append("<div class='tehtbuttonrow'></div>")

  .each(function() {
    var elem = $(this);
    var teht_id = $(this).attr("id");
    var ratk_id = "ratk_" + teht_id;
    var kuva_id = teht_id + "_kuva";

    $.get("tehtavat/" + teht_id + ".tex", function(data) {
      var parts = splitQuestionCode(data);

      elem.find(".tehtkoodi").before("<p>" + parts.question)

      .html( parts.stripped )

      .find("code").each(function() {
        Prism.highlightElement(this);
      });

      if (!elem.hasClass("tyhjasta"))
        elem.find(".tehtbuttonrow").prepend("<form action='https://www.overleaf.com/docs' method='post' target='_blank'><input type='hidden' name='encoded_snip' value='" + enhancedEncodeURIComponent( data ) + "'><input type='submit' class='tehtbutton' value='Tee Overleafissa'><input type='hidden' name='splash' value='none'></form>");

      if (elem.hasClass("kuvallinen"))
        elem.find("p:last-of-type")
          .after("<p><a target='_blank' href='tehtavat/" + kuva_id + ".pdf')\">Malli (pdf)</a></p>");

    }, "text");

    elem.find(".tehtratkaisu code").load("ratkaisut/" + ratk_id + ".tex", function() {
      Prism.highlightElement(this);
    });

    if (!elem.hasClass("tyhjasta")) {
      elem.find(".tehtbuttonrow")
        .append("<button type='button' class='tehtbutton' onclick=\"window.open('tehtavat/" + teht_id + ".tex')\">Lataa tiedostona</button>")

        .append("<div class=tehtcheckbox><input type='checkbox' class='tehtbutton' name='koodi' onclick=$('#" + teht_id + "').find('.tehtkoodi').toggle('fast')>Näytä koodi</div>")
    }

    elem.find(".tehtbuttonrow")
      .append("<div class=tehtcheckbox><input type='checkbox' class='tehtbutton' name='ratkaisu' onclick=$('#" + teht_id + "').find('.tehtratkaisu').toggle('fast')>Näytä ratkaisu</div>");
  });

  // sivun ylävalikko
//  var valikko = $("<nav><ul></ul></nav>");
  var valikko = $("<ul></ul>");
  $("section").each(function() {
    valikko.append("<li><a href='#" + $(this).attr("id") + "'>" + $(this).find("h2").text() + "</a></li>");
  });

  $("article").find("h1").after($("<nav></nav>").html(valikko));

// kokeeksi
/*  var h = window.location.hash;
console.log(h);
    if (h) {
//console.log($(h).offset().top);
//          $('html,body').animate({scrollTop: $(h).offset().top},'slow');
  location.hash=h;

  }
*/
});
