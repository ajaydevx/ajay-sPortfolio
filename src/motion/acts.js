/**
 * Act registry for "One Engine, Six Acts".
 * Registry only — consumers will be wired in later tasks.
 */

export const ACTS = [
  { id: 'home', num: '01', verb: 'BLOOM', label: 'HOME' },
  { id: 'about', num: '02', verb: 'RESOLVE', label: 'ABOUT' },
  { id: 'work', num: '03', verb: 'DEAL', label: 'WORK' },
  { id: 'stack', num: '04', verb: 'QUANTIZE', label: 'STACK' },
  { id: 'journey', num: '05', verb: 'PRINT', label: 'JOURNEY' },
  { id: 'contact', num: '06', verb: 'TRANSMIT', label: 'CONTACT' },
];

export const actById = (id) => ACTS.find((a) => a.id === id);
