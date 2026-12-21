// PAS À PAS — configuration (valeurs publiques, aucun secret ici)
export const CONFIG = {
  // Projet Supabase (le même que TANDEM) : synchro entre les deux téléphones + rappels
  SUPABASE_URL: 'https://picjglhegxuouapulsqo.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpY2pnbGhlZ3h1b3VhcHVsc3FvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2NjY4MTQsImV4cCI6MjExMzI0MjgxNH0.YjlzDsDhI-YjHugEfidbloX3dFwFrsg0Qh1D58m3wgU',
  // Clé publique Web Push (la clé privée est uniquement sur le serveur)
  VAPID_PUBLIC: 'BByQHTlOb_pkEJ4YrSfOBRerf8sJZ9otogHJvRC1O73pzkCpvdyBpu_m2Yq5C2K_coJjaEMjgnz0IFfp8tRlN-4',
};
