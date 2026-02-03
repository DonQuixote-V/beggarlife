// systems/sleepSystem.js
export function sleepAtBed(state){
  state.day += 1;
  state.hour = 8;
  state.minute = 0;

  state.energy = 100;
  state.hunger = 100;
  state.thirst = 100;

  state.save();
}
