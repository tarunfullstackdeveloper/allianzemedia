(function(){

"use strict";

const section =
    document.getElementById(
        "lrr-home-story"
    );

if(!section){
    return;
}

const elements =
    section.querySelectorAll(
        "[data-lrr-reveal]"
    );

if(
    !(
        "IntersectionObserver"
        in window
    )
){

    elements.forEach(
        function(element){

            element.classList.add(
                "is-visible"
            );

        }
    );

    return;
}

const observer =
    new IntersectionObserver(

        function(entries){

            entries.forEach(
                function(entry){

                    if(entry.isIntersecting){

                        entry.target
                        .classList.add(
                            "is-visible"
                        );

                        observer.unobserve(
                            entry.target
                        );

                    }

                }
            );

        },

        {
            threshold:0
        }

    );

elements.forEach(
    function(element){

        observer.observe(
            element
        );

    }
);

})();

(function () {

    const track =
        document.getElementById(
            "lrrTestimonialTrack"
        );

    const nextButton =
        document.getElementById(
            "lrrNextBtn"
        );

    const previousButton =
        document.getElementById(
            "lrrPrevBtn"
        );

    if (
        !track ||
        !nextButton ||
        !previousButton
    ) {

        return;
    }

    /* GET CARD WIDTH */

    function getCardWidth() {

        const card =
            track.querySelector(
                ".lrr-testimonial-card"
            );

        if (!card) {

            return 320;
        }

        const trackStyles =
            window.getComputedStyle(track);

        const gap =
            parseFloat(
                trackStyles.columnGap ||
                trackStyles.gap ||
                18
            );

        return card.offsetWidth + gap;
    }

    /* NEXT */

    nextButton.addEventListener(
        "click",
        function () {

            const maxScroll =
                track.scrollWidth -
                track.clientWidth;

            const almostAtEnd =
                track.scrollLeft >=
                maxScroll - 10;

            if (almostAtEnd) {

                track.scrollTo({
                    left: 0,
                    behavior: "smooth"
                });

            } else {

                track.scrollBy({
                    left: getCardWidth(),
                    behavior: "smooth"
                });
            }

        }
    );

    /* PREVIOUS */

    previousButton.addEventListener(
        "click",
        function () {

            if (track.scrollLeft <= 10) {

                track.scrollTo({

                    left:
                        track.scrollWidth -
                        track.clientWidth,

                    behavior: "smooth"

                });

            } else {

                track.scrollBy({

                    left: -getCardWidth(),

                    behavior: "smooth"

                });
            }

        }
    );

    /* AUTO SLIDE */

    let autoSlider;

    function startAutoSlider() {
        stopAutoSlider();

        autoSlider =
            window.setInterval(
                function () {

                    const maxScroll =
                        track.scrollWidth -
                        track.clientWidth;

                    if (
                        track.scrollLeft >=
                        maxScroll - 10
                    ) {

                        track.scrollTo({

                            left: 0,

                            behavior: "smooth"

                        });

                    } else {

                        track.scrollBy({

                            left:
                                getCardWidth(),

                            behavior:
                                "smooth"

                        });
                    }

                },

                6000
            );
    }

    function stopAutoSlider() {

        if (autoSlider) {

            window.clearInterval(
                autoSlider
            );
        }
    }

    startAutoSlider();

    /* Pause while interacting */

    track.addEventListener(
        "mouseenter",
        stopAutoSlider
    );

    track.addEventListener(
        "mouseleave",
        function () {

            stopAutoSlider();

            startAutoSlider();
        }
    );

    track.addEventListener(
        "touchstart",
        stopAutoSlider,
        {
            passive: true
        }
    );

    track.addEventListener("touchend", startAutoSlider, {passive:true});
    document.addEventListener(
        "visibilitychange",
        function () {

            if (document.hidden) {

                stopAutoSlider();

            } else {

                stopAutoSlider();

                startAutoSlider();
            }

        }
    );

})();

(function () {

"use strict";

const root =
document.getElementById(
    "lrr-private-mobility-marquee-v2"
);

if (
    !root ||
    root.dataset.lrrReady ===
    "true"
) {

    return;

}

root.dataset.lrrReady =
"true";

const gallery =
root.querySelector(
    "[data-lrr-gallery]"
);

const topTrack =
root.querySelector(
    '[data-lrr-track="top"]'
);

const bottomTrack =
root.querySelector(
    '[data-lrr-track="bottom"]'
);

if (
    !gallery ||
    !topTrack ||
    !bottomTrack
) {

    return;

}




/* =========================================================
   PREPARE LOOP
========================================================= */

function prepareLoop(track) {
    track.querySelectorAll(":scope > [aria-hidden=true]").forEach(node => node.remove());

    const originals =
        Array.from(
            track.children
        );

    const style =
        window.getComputedStyle(
            track
        );

    const gap =
        parseFloat(
            style.columnGap ||
            style.gap ||
            0
        );

    let loopWidth =
        0;

    originals.forEach(

        function (
            element,
            index
        ) {

            loopWidth +=
                element
                .getBoundingClientRect()
                .width;

            if (
                index <
                originals.length - 1
            ) {

                loopWidth +=
                    gap;

            }

        }

    );

    loopWidth +=
        gap;

    originals.forEach(

        function (element) {

            const clone =
                element.cloneNode(true);

            clone.setAttribute(
                "aria-hidden",
                "true"
            );

            track.appendChild(
                clone
            );

        }

    );

    return loopWidth;

}

/* =========================================================
   STATE
========================================================= */

let topLoopWidth =
0;

let bottomLoopWidth =
0;

let topTarget =
0;

let topCurrent =
0;

let bottomTarget =
0;

let bottomCurrent =
0;

let lastScrollY =
window.scrollY;

let marqueeActivated =
false;

let rafId =
0;

/* =========================================================
   SPEED
========================================================= */

const TOP_SPEED =
0.92;

const BOTTOM_SPEED =
0.78;

/* =========================================================
   SMOOTHNESS
========================================================= */

const TOP_SMOOTH =
0.16;

const BOTTOM_SMOOTH =
0.145;

/* =========================================================
   GALLERY VISIBILITY
========================================================= */

function galleryInView() {

    const rect =
        gallery
        .getBoundingClientRect();

    return (

        rect.bottom >
        -100

        &&

        rect.top <
        window.innerHeight +
        100

    );

}

/* =========================================================
   ACTIVATION POINT
========================================================= */

function shouldActivate() {

    const rect =
        gallery
        .getBoundingClientRect();

    /*
       First image remains fully visible
       while section enters viewport.

       Movement starts only after gallery
       reaches this position.
    */

    return (

        rect.top <=
        window.innerHeight *
        .68

    );

}

/* =========================================================
   APPLY TRANSFORMS
========================================================= */

function applyTransforms() {

    topTrack.style.transform =

        "translate3d(" +

        topCurrent.toFixed(2) +

        "px,0,0)";

    bottomTrack.style.transform =

        "translate3d(" +

        bottomCurrent.toFixed(2) +

        "px,0,0)";

}

/* =========================================================
   SCROLL
========================================================= */

function onScroll() {

    const scrollY =
        window.scrollY;

    let delta = scrollY -
        lastScrollY;

    lastScrollY =
        scrollY;

    if (!galleryInView()) {

        return;

    }

    if (!marqueeActivated) {
        if (!shouldActivate()) return;
        marqueeActivated = true;
        // Keep the part of a wheel step that passed the activation point.
        delta = Math.min(delta, window.innerHeight * .68 - gallery.getBoundingClientRect().top);
    }

    /* =====================================================
       RESET WHEN SCROLLING BACK ABOVE SECTION
    ====================================================== */

    const rect =
        gallery
        .getBoundingClientRect();

    if (
        rect.top >
        window.innerHeight *
        .82
    ) {

        marqueeActivated =
            false;

        topTarget =
            0;

        topCurrent =
            0;

        bottomTarget =

            bottomLoopWidth
            ?
            -bottomLoopWidth *
            .12
            :
            -60;

        bottomCurrent =
            bottomTarget;

        applyTransforms();

        return;

    }

    /* =====================================================
       TOP ROW → LEFT
    ====================================================== */

    topTarget -=

        delta *
        TOP_SPEED;

    /* =====================================================
       BOTTOM ROW → OPPOSITE
    ====================================================== */

    bottomTarget +=

        delta *
        BOTTOM_SPEED;

    requestTick();

}

/* =========================================================
   ANIMATION
========================================================= */

function animate() {

    rafId =
        0;

    topCurrent +=

        (
            topTarget -
            topCurrent
        )

        *
        TOP_SMOOTH;

    bottomCurrent +=

        (
            bottomTarget -
            bottomCurrent
        )

        *
        BOTTOM_SMOOTH;

    /* =====================================================
       TOP LOOP
    ====================================================== */

    if (
        topLoopWidth >
        0
    ) {

        while (
            topTarget <=
            -topLoopWidth
        ) {

            topTarget +=
                topLoopWidth;

            topCurrent +=
                topLoopWidth;

        }

        while (
            topTarget >
            0
        ) {

            topTarget -=
                topLoopWidth;

            topCurrent -=
                topLoopWidth;

        }

    }

    /* =====================================================
       BOTTOM LOOP
    ====================================================== */

    if (
        bottomLoopWidth >
        0
    ) {

        while (
            bottomTarget >=
            0
        ) {

            bottomTarget -=
                bottomLoopWidth;

            bottomCurrent -=
                bottomLoopWidth;

        }

        while (
            bottomTarget <
            -bottomLoopWidth
        ) {

            bottomTarget +=
                bottomLoopWidth;

            bottomCurrent +=
                bottomLoopWidth;

        }

    }

    applyTransforms();

    const moving =

        Math.abs(
            topTarget -
            topCurrent
        )
        >
        .05

        ||

        Math.abs(
            bottomTarget -
            bottomCurrent
        )
        >
        .05;

    if (moving) {

        requestTick();

    }

}

/* =========================================================
   RAF
========================================================= */

function requestTick() {

    if (rafId) {

        return;

    }

    rafId =
        window
        .requestAnimationFrame(
            animate
        );

}

/* =========================================================
   INITIALISE
========================================================= */

function initialise() {
    lastScrollY = window.scrollY;

    topLoopWidth =
        prepareLoop(
            topTrack
        );

    bottomLoopWidth =
        prepareLoop(
            bottomTrack
        );

    /* TOP STARTS FROM FIRST IMAGE */

    topTarget =
        0;

    topCurrent =
        0;

    /* BOTTOM REMAINS OFFSET */

    bottomTarget =

        bottomLoopWidth
        ?
        -bottomLoopWidth *
        .12
        :
        -60;

    bottomCurrent =
        bottomTarget;

    applyTransforms();

}

/* =========================================================
   EVENTS
========================================================= */

window.addEventListener(

    "scroll",

    onScroll,

    {
        passive: true
    }

);

new ResizeObserver(initialise).observe(gallery);

})();

(function () {

"use strict";

const root =
document.getElementById(
    "lrr-mobility-process"
);

if (
    !root ||
    root.dataset.lrrProcessReady === "true"
) {
    return;
}

root.dataset.lrrProcessReady =
"true";

const left =
root.querySelector(
    ".lrr-process-left"
);

const right =
root.querySelector(
    ".lrr-process-right"
);

const viewport =
root.querySelector(
    "[data-lrr-process-viewport]"
);

const track =
root.querySelector(
    "[data-lrr-process-track]"
);

const items =
Array.from(
    root.querySelectorAll(
        "[data-lrr-process-item]"
    )
);

if (
    !left ||
    !right ||
    !viewport ||
    !track ||
    !items.length
) {
    return;
}

/* =========================================================
   DEVICE / MOTION
========================================================= */


/* =========================================================
   STATE
========================================================= */

let mobileMode = false;

let startY = 0;
let endY = 0;

let targetY = 0;
let currentY = 0;

let mobileStartOffset = 0;
let mobileRunway = 1;

let rafId = 0;
let previousFrame = 0;
let resizeTimer = 0;

let lastWindowWidth =
window.innerWidth;

let lastVisualWidth =
window.visualViewport
?
window.visualViewport.width
:
window.innerWidth;

/* =========================================================
   HELPERS
========================================================= */

function clamp(value,min,max) {

    return Math.min(
        Math.max(value,min),
        max
    );

}

function damp(
    current,
    target,
    speed,
    dt
) {

    return (
        target +
        (
            current -
            target
        )
        *
        Math.exp(
            -speed * dt
        )
    );

}

function snapToDevicePixel(value) {

    const ratio =
        Math.min(
            window.devicePixelRatio || 1,
            3
        );

    return (
        Math.round(value * ratio)
        /
        ratio
    );

}

/* =========================================================
   RESPONSIVE MODE
========================================================= */

function shouldUseMobileMode() {
    return window.matchMedia("(max-width:767px)").matches;
}

function applyMode() {

    mobileMode =
        shouldUseMobileMode();

    root.classList.toggle(
        "lrr-mobile-process-mode",
        mobileMode
    );

}

/* =========================================================
   ACTIVE ITEM
========================================================= */

function updateActiveItem() {

    if (mobileMode) {

        const denominator =
            endY - startY;

        const progress =
            denominator === 0
            ?
            0
            :
            clamp(
                (
                    currentY -
                    startY
                )
                /
                denominator,
                0,
                1
            );

        const activeIndex =
            Math.round(
                progress *
                (items.length - 1)
            );

        items.forEach(
            function (item,index) {

                item.classList.toggle(
                    "is-active",
                    index === activeIndex
                );

            }
        );

        return;
    }

    const viewportRect =
        viewport.getBoundingClientRect();

    const center =
        viewportRect.top +
        viewportRect.height * .50;

    let nearest = null;
    let nearestDistance = Infinity;

    items.forEach(
        function (item) {

            const rect =
                item.getBoundingClientRect();

            const itemCenter =
                rect.top +
                rect.height / 2;

            const distance =
                Math.abs(
                    itemCenter - center
                );

            if (
                distance <
                nearestDistance
            ) {

                nearestDistance =
                    distance;

                nearest =
                    item;

            }

        }
    );

    items.forEach(
        function (item) {

            item.classList.toggle(
                "is-active",
                item === nearest
            );

        }
    );

}

/* =========================================================
   TRACK RANGE
========================================================= */

function calculateTrackRange() {

    const viewportHeight =
        viewport.clientHeight;

    const firstItem =
        items[0];

    const lastItem =
        items[items.length - 1];

    if (mobileMode) {

        const firstTopGap = 18;

        startY =
            firstTopGap -
            firstItem.offsetTop;

        const finalBottomGap = 22;

        endY =
            viewportHeight -
            finalBottomGap -
            (
                lastItem.offsetTop +
                lastItem.offsetHeight
            );

        return;
    }

    const viewportCenter =
        viewportHeight / 2;

    const firstCenter =
        firstItem.offsetTop +
        firstItem.offsetHeight / 2;

    const lastCenter =
        lastItem.offsetTop +
        lastItem.offsetHeight / 2;

    startY =
        viewportCenter -
        firstCenter;

    endY =
        viewportCenter -
        lastCenter;

}

/* =========================================================
   MEASURE
========================================================= */

function measure() {

    applyMode();



    root.style.height =
        "auto";

    track.style.transform =
        "translate3d(0,0,0)";

    calculateTrackRange();

    const travel =
        Math.abs(
            endY - startY
        );

    

    if (mobileMode) {

        mobileStartOffset =
            right.offsetTop;

        const stableHeight =
            Math.max(
                right.offsetHeight,
                document.documentElement.clientHeight
            );

        /*
           Shorter runway = faster mobile response,
           while keeping every card readable.
        */
        mobileRunway =
            Math.max(
                stableHeight * .40,
                travel * .74
            );

        root.style.height =
            (
                mobileStartOffset +
                stableHeight +
                mobileRunway +
                20
            )
            +
            "px";

    }
    else {

        const runway =
            Math.max(
                window.innerHeight * .9,
                travel * 1.5
            );

        root.style.height =
            (
                window.innerHeight +
                runway
            )
            +
            "px";

    }

    previousFrame = 0;

    updateTarget(true);

}

/* =========================================================
   SCROLL TARGET
========================================================= */

function updateTarget(immediate) {



    let progress = 0;

    if (mobileMode) {

        // Sections above can expand after measurement.
        const travelled = -root.getBoundingClientRect().top - mobileStartOffset;

        progress =
            clamp(
                travelled /
                Math.max(1,mobileRunway),
                0,
                1
            );

    }
    else {

        const rect =
            root.getBoundingClientRect();

        const distance =
            Math.max(
                1,
                root.offsetHeight -
                window.innerHeight
            );

        progress =
            clamp(
                -rect.top /
                distance,
                0,
                1
            );

    }

    targetY =
        startY +
        (
            endY - startY
        )
        *
        progress;

    if (immediate) {

        currentY =
            targetY;

        const displayY =
            mobileMode
            ?
            snapToDevicePixel(currentY)
            :
            currentY.toFixed(2);

        track.style.transform =
            "translate3d(0," +
            displayY +
            "px,0)";

        updateActiveItem();

        return;
    }

    requestRender();

}

/* =========================================================
   RENDER
========================================================= */

function render(time) {

    rafId = 0;

    if (!previousFrame) {
        previousFrame = time;
    }

    const dt =
        clamp(
            (
                time -
                previousFrame
            )
            /
            1000,
            .001,
            .05
        );

    previousFrame =
        time;

    currentY =
        damp(
            currentY,
            targetY,
            mobileMode ? 18 : 7.2,
            dt
        );

    const displayY =
        mobileMode
        ?
        snapToDevicePixel(currentY)
        :
        currentY.toFixed(2);

    track.style.transform =
        "translate3d(0," +
        displayY +
        "px,0)";

    updateActiveItem();

    if (
        Math.abs(
            targetY -
            currentY
        )
        >
        .08
    ) {
        requestRender();
    }

}

function requestRender() {

    if (rafId) {
        return;
    }

    rafId =
        window.requestAnimationFrame(
            render
        );

}

/* =========================================================
   RESIZE / RECALCULATION
========================================================= */

function scheduleMeasure() {

    clearTimeout(
        resizeTimer
    );

    resizeTimer =
        setTimeout(
            function () {

                previousFrame = 0;
                measure();

            },
            150
        );

}

window.addEventListener(
    "scroll",
    function () {
        updateTarget(false);
    },
    {
        passive:true
    }
);

window.addEventListener(
    "resize",
    function () {

        const newWidth =
            window.innerWidth;

        const widthDifference =
            Math.abs(
                newWidth -
                lastWindowWidth
            );

        lastWindowWidth =
            newWidth;

        /*
           Ignore mobile browser toolbar height changes.
           Recalculate only when width genuinely changes.
        */
        if (
            mobileMode &&
            widthDifference <= 4
        ) {
            return;
        }

        scheduleMeasure();

    },
    {
        passive:true
    }
);

if (window.visualViewport) {

    window.visualViewport.addEventListener(
        "resize",
        function () {

            const newWidth =
                window.visualViewport.width;

            const widthDifference =
                Math.abs(
                    newWidth -
                    lastVisualWidth
                );

            lastVisualWidth =
                newWidth;

            if (
                mobileMode &&
                widthDifference <= 4
            ) {
                return;
            }

            scheduleMeasure();

        },
        {
            passive:true
        }
    );

}

window.addEventListener(
    "orientationchange",
    function () {

        setTimeout(
            function () {

                lastWindowWidth =
                    window.innerWidth;

                if (window.visualViewport) {
                    lastVisualWidth =
                        window.visualViewport.width;
                }

                scheduleMeasure();

            },
            250
        );

    },
    {
        passive:true
    }
);

if (
    document.fonts &&
    document.fonts.ready
) {

    document.fonts.ready.then(
        function () {
            scheduleMeasure();
        }
    );

}

const processImage =
root.querySelector(
    ".lrr-process-image"
);

if (
    processImage &&
    !processImage.complete
) {

    processImage.addEventListener(
        "load",
        scheduleMeasure,
        {
            once:true
        }
    );

}

if (
    "ResizeObserver" in window
) {

    const observer =
        new ResizeObserver(
            function () {
                scheduleMeasure();
            }
        );

    /*
       Observe only stable content.
       Never observe the animated track itself.
    */
    observer.observe(left);

}

window.addEventListener(
    "pageshow",
    function (event) {

        if (event.persisted) {
            scheduleMeasure();
        }

    }
);

/* =========================================================
   INITIALISE
========================================================= */

requestAnimationFrame(
    function () {

        requestAnimationFrame(
            function () {

                lastWindowWidth =
                    window.innerWidth;

                if (window.visualViewport) {
                    lastVisualWidth =
                        window.visualViewport.width;
                }

                measure();

            }
        );

    }
);

})();
