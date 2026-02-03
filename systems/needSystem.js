// systems/needSystem.js

let hungerZeroTime = 0;
let thirstZeroTime = 0;

const DEATH_LIMIT = 20;

export function updateNeeds(state){
  if(!state || !state.player || !state.NEED_DECAY) return;

  const {
    player,
    NEED_DECAY,
    isRunning,
    onRed,
    onDeath,
    onFaint
  } = state;

  // ===== DECAY =====
  player.hunger = Math.max(0, player.hunger - NEED_DECAY.hunger);
  player.thirst = Math.max(0, player.thirst - NEED_DECAY.thirst);

  if(isRunning && player.stamina > 0){
    player.stamina = Math.max(0, player.stamina - NEED_DECAY.staminaRun);
    player.energy  = Math.max(0, player.energy - 0.6);
  }else{
    player.stamina = Math.min(100, player.stamina + NEED_DECAY.staminaRegen);
    player.energy  = Math.max(0, player.energy - NEED_DECAY.energy);
  }

  // ===== FOOD / WATER DEATH =====
  if(player.hunger === 0){
    hungerZeroTime += 2;
    onRed?.(true);
    if(hungerZeroTime >= DEATH_LIMIT) onDeath?.();
  }else hungerZeroTime = 0;

  if(player.thirst === 0){
    thirstZeroTime += 2;
    onRed?.(true);
    if(thirstZeroTime >= DEATH_LIMIT) onDeath?.();
  }else thirstZeroTime = 0;

  if(player.hunger > 0 && player.thirst > 0){
    onRed?.(false);
  }

  // ===== FAINT =====
  if(player.energy === 0){
    onFaint?.();
  }
}
