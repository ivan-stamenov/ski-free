import kaboom from "https://unpkg.com/kaboom/dist/kaboom.mjs";

kaboom({ scale: 3, background: [255, 255, 255] });

const obstacles = ["burnt-tree", "large-tree", "ramp", "tree", "tree", "tree", "dog"];

for (const obstacle of obstacles) {
  if (obstacle === "dog") continue;
  loadSprite(obstacle, `/sprites/${obstacle}.png`);
}

loadSpriteAtlas("/sprites/atlas.png", {
  skier: {
    x: 0,
    y: 0,
    width: 320,
    height: 70,
    sliceX: 10,
    sliceY: 2,
    anims: {
      right: 0,
      "right-down": 1,
      "down-right": 2,
      down: 3,
      "jump-back": 4,
      "jump-back-v": 14,
      "jump-down": 5,
      "jump-front": 6,
      "jump-front-v": 12,
      "jump-v": 7,
      "jump-side": 8,
      "jump-side-grouped": 13,
      walking: {
        from: 10,
        to: 11,
        speed: 3,
        loop: true,
      },
      ouch: 9,
    },
  },
  dog: {
    x: 0,
    y: 71,
    width: 88,
    height: 19,
    sliceX: 4,
    anims: {
      idle: {
        from: 0,
        to: 1,
        speed: 6,
        loop: true,
      },
      woof: {
        from: 1,
        to: 3,
        speed: 6,
        loop: true,
      },
    },
  },
});

scene("ski", () => {
  let SPEED_X = 0;
  let SPEED_Y = 0;
  let MOVING = false;
  let AIRBORNE = false;

  const skier = add([
    sprite("skier"),
    area(),
    pos(width() / 2, height() / 5),
    anchor("center"),
    {
      state: "right",
    },
  ]);

  spawnObstacle();

  function setState(state) {
    switch (state) {
      case "right-up":
        skier.state = "right-up";
        skier.play("walking");
        MOVING = true;
        SPEED_X = 20;
        SPEED_Y = -10;
        break;
      case "right":
        skier.state = "right";
        skier.play("right");
        MOVING = false;
        break;
      case "right-down":
        skier.state = "right-down";
        skier.play("right-down");
        MOVING = true;
        SPEED_X = 60;
        SPEED_Y = 30;
        break;
      case "down-right":
        skier.state = "down-right";
        skier.play("down-right");
        MOVING = true;
        SPEED_X = 30;
        SPEED_Y = 60;
        break;
      case "down":
        skier.state = "down";
        skier.play("down");
        MOVING = true;
        SPEED_X = 0;
        SPEED_Y = 90;
        break;
      case "down-left":
        skier.state = "down-left";
        skier.play("down-right");
        MOVING = true;
        SPEED_X = -30;
        SPEED_Y = 60;
        break;
      case "left-down":
        skier.state = "left-down";
        skier.play("right-down");
        MOVING = true;
        SPEED_X = -60;
        SPEED_Y = 30;
        break;
      case "left":
        skier.state = "left";
        skier.play("right");
        MOVING = false;
        break;
      case "left-up":
        skier.state = "left-up";
        skier.play("walking");
        MOVING = true;
        SPEED_X = -20;
        SPEED_Y = -10;
        break;
      default:
        skier.state = "right";
        skier.play("right");
        MOVING = false;
    }
    setFlipState();
  }

  function setFlipState() {
    switch (skier.state) {
      case "down-left":
      case "left-down":
      case "left":
      case "left-up":
        skier.flipX = true;
        break;
      default:
        skier.flipX = false;
    }
  }

  onKeyPress("up", () => {
    if (!AIRBORNE)
      switch (skier.state) {
        case "right":
          setState("right-up");
          break;
        case "right-down":
          setState("right");
          break;
        case "down-right":
          setState("right-down");
          break;
        case "down-left":
          setState("left-down");
          break;
        case "left-down":
          setState("left");
          break;
        case "left":
          setState("left-up");
          break;
        case "down":
          setState("right");
          break;
      }
  });

  onKeyPress("down", () => {
    if (!AIRBORNE)
      switch (skier.state) {
        case "right-up":
          setState("right");
          break;
        case "right":
          setState("right-down");
          break;
        case "right-down":
          setState("down-right");
          break;
        case "left":
          setState("left-down");
          break;
        case "left-down":
          setState("down-left");
          break;
        case "left-up":
          setState("left");
          break;
        default:
          setState("down");
      }
  });

  onKeyPress("left", () => {
    if (!AIRBORNE)
      switch (skier.state) {
        case "left-down":
          setState("left");
          break;
        case "down-left":
          setState("left-down");
          break;
        case "down":
          setState("down-left");
          break;
        case "down-right":
          setState("down");
          break;
        case "right-down":
          setState("down-right");
          break;
        case "right":
          setState("right-down");
          break;
        case "right-up":
          setState("left-up");
          break;
      }
  });

  onKeyPress("right", () => {
    if (!AIRBORNE)
      switch (skier.state) {
        case "left-up":
          setState("right-up");
          break;
        case "left":
          setState("left-down");
          break;
        case "left-down":
          setState("down-left");
          break;
        case "down-left":
          setState("down");
          break;
        case "down":
          setState("down-right");
          break;
        case "down-right":
          setState("right-down");
          break;
        case "right-down":
          setState("right");
          break;
      }
  });

  onKeyPress("space", () => {
    if (!AIRBORNE)
      if (MOVING)
        switch (skier.state) {
          case "right-down":
          case "down-right":
          case "left-down":
          case "down-left":
            jumpSide();
            break;
          case "down":
            flipFront();
            break;
        }
      else setState("down")
  });

  function spawnObstacle() {
    const name = choose(obstacles);
    let role = "danger";
    switch (name) {
      case "ramp":
        role = "ramp";
        break;
      case "dog":
        role = "dog";
        break;
    }
    const obstacle = add([
      sprite(name),
      area(),
      pos(rand(width()), height()),
      anchor("bot"),
      role,
      "obstacle",
    ]);
    obstacle.flipX = rand(0, 1) < 0.5;
    if (name === "dog") {
      obstacle.play("idle");
    }
  }

  loop(1, () => {
    if (MOVING && !skier.state.endsWith("up")) spawnObstacle();
  });

  onUpdate("obstacle", (o) => {
    if (MOVING) {
      o.move(-SPEED_X, -SPEED_Y);
      if (o.pos.y < -height() / 4) {
        destroy(o);
      }
    }
  });

  skier.onCollide("danger", () => {
    crash();
  });

  skier.onCollide("dog", (dog) => {
    dog.flipX = false;
    dog.play("woof");
    if (rand(0, 1) < 0.5) crash();
    wait(1, () => {
      dog.stop();
      dog.play("idle");
    });
  });

  skier.onCollide("ramp", () => {
    if (!AIRBORNE)
      switch (skier.state) {
        case "right-down":
        case "down-right":
        case "left-down":
        case "down-left":
          jumpSide();
          break;
        case "down":
          flipBack();
          break;
      }
  });

  function flipBack() {
    AIRBORNE = true;
    skier.play("jump-back");
    SPEED_Y = -20;
    wait(0.5, () => {
      skier.play("jump-down");
      SPEED_Y = 60;
      wait(0.5, () => {
        skier.play("jump-front");
        SPEED_Y = 120;
        wait(0.5, () => {
          skier.play("jump-front-v");
          SPEED_Y = 240;
          wait(0.5, () => {
            skier.play("jump-v");
            SPEED_Y = 90;
            wait(0.5, () => {
              skier.play("jump-back-v");
              SPEED_Y = 60;
              wait(0.5, () => {
                AIRBORNE = false;
                setState("down");
              });
            });
          });
        });
      });
    });
  }

  function jumpSide() {
    AIRBORNE = true;
    skier.play("jump-side");
    SPEED_Y = -20;
    wait(0.5, () => {
      skier.play("jump-side-grouped");
      SPEED_Y = 120;
      wait(1, () => {
        skier.play("jump-side");
        SPEED_Y = 180;
        wait(0.5, () => {
          AIRBORNE = false;
          setState(skier.state);
        });
      });
    });
  }

  function flipFront() {
    AIRBORNE = true;
    skier.play("jump-front-v");
    SPEED_Y = 20;
    wait(0.5, () => {
      skier.play("jump-front");
      SPEED_Y = 60;
      wait(0.5, () => {
        skier.play("jump-down");
        SPEED_Y = 180;
        wait(0.5, () => {
          skier.play("jump-back-v");
          //SPEED_Y = 240
          wait(0.5, () => {
            skier.play("jump-v");
            SPEED_Y = 120;
            wait(0.5, () => {
              AIRBORNE = false;
              setState("down");
            });
          });
        });
      });
    });
  }

  function crash() {
    if (AIRBORNE || skier.state.endsWith("up")) return;
    shake(5);
    skier.flipX = false;
    skier.play("ouch");
    MOVING = false;
  }
});

go("ski");
