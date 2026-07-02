// ===== IRON EMPIRE - GAME DATA =====

const STAFF_MAX_LEVEL = 5;
const STAFF_EXTRA_UNLOCK = { 2: 12, 3: 20 }; // 2nd copy at player level 12, 3rd at 20

const EQUIPMENT = [
  { id: 'dumbbells', name: { es: 'Mancuernas', en: 'Dumbbells' }, icon: '🏋️', desc: { es: 'El básico de todo gym. Atraen principiantes.', en: 'Every gym\'s basics. They draw in beginners.' }, baseCost: 50, costMult: 1.85, incomePerLevel: 0.4, membersPerLevel: 2, capacityPerLevel: 2, reqLevel: 1 },
  { id: 'bench', name: { es: 'Banco Plano', en: 'Flat Bench' }, icon: '🏋️‍♀️', desc: { es: 'Press de banca, el rey de los ejercicios.', en: 'Bench press, the king of exercises.' }, baseCost: 200, costMult: 1.9, incomePerLevel: 1.0, membersPerLevel: 3, capacityPerLevel: 2, reqLevel: 1 },
  { id: 'squat_rack', name: 'Squat Rack', icon: '🔱', desc: { es: 'Para los que no saltean leg day.', en: 'For those who never skip leg day.' }, baseCost: 600, costMult: 1.95, incomePerLevel: 2.0, membersPerLevel: 4, capacityPerLevel: 3, reqLevel: 2 },
  { id: 'treadmill', name: { es: 'Cinta de Correr', en: 'Treadmill' }, icon: '🏃‍♂️', desc: 'Cardio warriors love this.', baseCost: 1500, costMult: 1.95, incomePerLevel: 2.6, membersPerLevel: 5, capacityPerLevel: 3, reqLevel: 3 },
  { id: 'cables', name: { es: 'Polea / Cables', en: 'Cable / Pulley' }, icon: '🔗', desc: { es: 'Versatilidad total. Mil ejercicios.', en: 'Total versatility. A thousand exercises.' }, baseCost: 4000, costMult: 2.0, incomePerLevel: 3.2, membersPerLevel: 5, capacityPerLevel: 4, reqLevel: 4 },
  { id: 'leg_press', name: { es: 'Prensa de Piernas', en: 'Leg Press' }, icon: '💺', desc: { es: 'Para empujar peso de verdad.', en: 'For pushing some real weight.' }, baseCost: 10000, costMult: 2.05, incomePerLevel: 4.5, membersPerLevel: 6, capacityPerLevel: 4, reqLevel: 5 },
  { id: 'smith', name: 'Smith Machine', icon: '⚒️', desc: { es: 'Guiada y segura. Ideal para entrenar solo.', en: 'Guided and safe. Perfect for training solo.' }, baseCost: 25000, costMult: 2.1, incomePerLevel: 7.0, membersPerLevel: 7, capacityPerLevel: 5, reqLevel: 7 },
  { id: 'pool', name: { es: 'Pileta de Natación', en: 'Swimming Pool' }, icon: '🏊', desc: { es: 'El upgrade premium. Cambia todo.', en: 'The premium upgrade. Changes everything.' }, baseCost: 75000, costMult: 2.25, incomePerLevel: 16, membersPerLevel: 15, capacityPerLevel: 10, reqLevel: 9 },
  { id: 'sauna', name: 'Sauna', icon: '🧖', desc: { es: 'Relax post-entreno. Atrae membresías premium.', en: 'Post-workout relaxation. Attracts premium memberships.' }, baseCost: 180000, costMult: 2.3, incomePerLevel: 22, membersPerLevel: 12, capacityPerLevel: 5, reqLevel: 11 },
  { id: 'crossfit', name: { es: 'Zona CrossFit', en: 'CrossFit Zone' }, icon: '🤸', desc: { es: 'Box jumps, rope climbs, WODs. La fiebre CrossFit.', en: 'Box jumps, rope climbs, WODs. The CrossFit craze.' }, baseCost: 450000, costMult: 2.35, incomePerLevel: 32, membersPerLevel: 20, capacityPerLevel: 15, reqLevel: 13 },
  { id: 'boxing', name: { es: 'Ring de Boxeo', en: 'Boxing Ring' }, icon: '🥊', desc: { es: 'Entrenamiento de combate. Atrae fighters.', en: 'Combat training. Attracts fighters.' }, baseCost: 1200000, costMult: 2.4, incomePerLevel: 48, membersPerLevel: 25, capacityPerLevel: 10, reqLevel: 15 },
  { id: 'spa', name: { es: 'Spa Completo', en: 'Full Spa' }, icon: '💆', desc: { es: 'Masajes, crioterapia, el paquete full.', en: 'Massages, cryotherapy, the full package.' }, baseCost: 3500000, costMult: 2.5, incomePerLevel: 80, membersPerLevel: 30, capacityPerLevel: 8, reqLevel: 18 },
];

const STAFF = [
  { id: 'trainer', name: { es: 'Entrenador', en: 'Trainer' }, icon: '💪', role: 'Personal Trainer', effect: { es: '+50% ingresos de equipamiento', en: '+50% equipment income' }, costBase: 500, costMult: 2.5, salary: 63, incomeMult: 0.5, reqLevel: 2 },
  { id: 'receptionist', name: { es: 'Recepcionista', en: 'Receptionist' }, icon: '👩‍💼', role: { es: 'Atención al Cliente', en: 'Customer Service' }, effect: { es: '+1 miembro cada 25s automático', en: '+1 member every 25s automatically' }, costBase: 1000, costMult: 2.5, salary: 88, autoMembers: 1, reqLevel: 3 },
  { id: 'cleaner', name: { es: 'Personal de Limpieza', en: 'Cleaning Staff' }, icon: '🧹', role: { es: 'Mantenimiento', en: 'Maintenance' }, effect: { es: '+20% reputación por tick', en: '+20% reputation per tick' }, costBase: 800, costMult: 2.0, salary: 50, repMult: 0.2, reqLevel: 4 },
  { id: 'nutritionist', name: { es: 'Nutricionista', en: 'Nutritionist' }, icon: '🥗', role: { es: 'Asesor Nutricional', en: 'Nutrition Advisor' }, effect: { es: '+30% ingresos, +5 capacidad', en: '+30% income, +5 capacity' }, costBase: 3000, costMult: 2.5, salary: 150, incomeMult: 0.3, capacityBonus: 5, reqLevel: 6 },
  { id: 'physio', name: { es: 'Kinesiólogo', en: 'Physical Therapist' }, icon: '🩺', role: { es: 'Rehabilitación', en: 'Rehabilitation' }, effect: { es: '+40% reputación, reduce lesiones', en: '+40% reputation, reduces injuries' }, costBase: 5000, costMult: 2.5, salary: 200, repMult: 0.4, reqLevel: 8 },
  { id: 'influencer', name: { es: 'Influencer Fitness', en: 'Fitness Influencer' }, icon: '📱', role: 'Marketing', effect: { es: '+1 miembro cada 20s, +reputación', en: '+1 member every 20s, +reputation' }, costBase: 8000, costMult: 3.0, salary: 300, autoMembers: 1, repMult: 0.3, reqLevel: 10 },
  { id: 'manager', name: { es: 'Gerente', en: 'Manager' }, icon: '👔', role: { es: 'Administración', en: 'Administration' }, effect: { es: '-20% costos de todo', en: '-20% on all costs' }, costBase: 15000, costMult: 3.0, salary: 500, costReduction: 0.2, reqLevel: 12 },
  { id: 'champion', name: { es: 'Campeón Retirado', en: 'Retired Champion' }, icon: '🏅', role: { es: 'Embajador', en: 'Ambassador' }, effect: { es: 'x2 premios de competencias', en: 'x2 competition prizes' }, costBase: 50000, costMult: 3.5, salary: 875, compMult: 2, reqLevel: 15 },
];

const COMPETITIONS = [
  { id: 'local', name: { es: 'Torneo de Barrio', en: 'Local Tournament' }, icon: '🏠', desc: { es: 'Competencia local de pesas. Bajo riesgo.', en: 'Local weightlifting competition. Low risk.' }, reward: 500, repReward: 10, xpReward: 30, cooldown: 600, minRep: 0, winChance: 0.8 },
  { id: 'city', name: { es: 'Campeonato Municipal', en: 'City Championship' }, icon: '🏙️', desc: { es: 'Los mejores del municipio. Nivel intermedio.', en: 'The best in the city. Intermediate level.' }, reward: 2000, repReward: 30, xpReward: 80, cooldown: 1200, minRep: 50, winChance: 0.6 },
  { id: 'regional', name: { es: 'Regional de Powerlifting', en: 'Regional Powerlifting' }, icon: '🗺️', desc: { es: 'Deadlift, squat, bench. Los tres grandes.', en: 'Deadlift, squat, bench. The big three.' }, reward: 8000, repReward: 80, xpReward: 200, cooldown: 2400, minRep: 200, winChance: 0.45 },
  { id: 'national', name: { es: 'Nacional de Fuerza', en: 'National Strength Championship' }, icon: '🏅', desc: { es: 'Lo mejor del país compite acá.', en: 'The best in the country compete here.' }, reward: 30000, repReward: 200, xpReward: 500, cooldown: 5400, minRep: 500, winChance: 0.3 },
  { id: 'continental', name: { es: 'Sudamericano', en: 'Continental Championship' }, icon: '🌎', desc: { es: 'Argentina vs. Brasil vs. todos. Épico.', en: 'The best of the continent go head to head. Epic.' }, reward: 100000, repReward: 500, xpReward: 1200, cooldown: 10800, minRep: 1500, winChance: 0.2 },
  { id: 'world', name: { es: 'Mundial de Pesas', en: 'World Weightlifting Championship' }, icon: '🌍', desc: { es: 'El pináculo. Solo los mejores del mundo.', en: 'The pinnacle. Only the best in the world.' }, reward: 500000, repReward: 2000, xpReward: 5000, cooldown: 21600, minRep: 5000, winChance: 0.1 },
];

const ACHIEVEMENTS = [
  { id: 'first_equip', name: { es: 'Primer Paso', en: 'First Step' }, icon: '👟', desc: { es: 'Comprá tu primer equipamiento', en: 'Buy your first equipment' }, check: () => Object.values(game.equipment).some(e => e.level > 0) },
  { id: 'ten_members', name: { es: 'Ya Somos 10', en: 'Now We\'re 10' }, icon: '👥', desc: { es: 'Llegá a 10 miembros', en: 'Reach 10 members' }, check: () => game.members >= 10 },
  { id: 'fifty_members', name: { es: 'Medio Centenar', en: 'Half a Hundred' }, icon: '🎉', desc: { es: 'Llegá a 50 miembros', en: 'Reach 50 members' }, check: () => game.members >= 50 },
  { id: 'hundred_members', name: { es: 'Club de los 100', en: 'The 100 Club' }, icon: '💯', desc: { es: 'Llegá a 100 miembros', en: 'Reach 100 members' }, check: () => game.members >= 100 },
  { id: 'thousand_bucks', name: { es: 'Primer Luca', en: 'First Grand' }, icon: '💵', desc: { es: 'Ganá $1,000 en total', en: 'Earn $1,000 total' }, check: () => game.totalMoneyEarned >= 1000 },
  { id: 'ten_k', name: { es: 'Diez Lucas', en: 'Ten Grand' }, icon: '💰', desc: { es: 'Ganá $10,000 en total', en: 'Earn $10,000 total' }, check: () => game.totalMoneyEarned >= 10000 },
  { id: 'hundred_k', name: { es: 'Seis Cifras', en: 'Six Figures' }, icon: '🤑', desc: { es: 'Ganá $100,000 en total', en: 'Earn $100,000 total' }, check: () => game.totalMoneyEarned >= 100000 },
  { id: 'million', name: { es: 'Millonario', en: 'Millionaire' }, icon: '👑', desc: { es: 'Ganá $1,000,000 en total', en: 'Earn $1,000,000 total' }, check: () => game.totalMoneyEarned >= 1000000 },
  { id: 'first_comp', name: { es: 'Competidor', en: 'Competitor' }, icon: '🏆', desc: { es: 'Ganá tu primera competencia', en: 'Win your first competition' }, check: () => Object.values(game.competitions).some(c => c.wins > 0) },
  { id: 'five_comps', name: { es: 'Racha Ganadora', en: 'Winning Streak' }, icon: '🔥', desc: { es: 'Ganá 5 competencias', en: 'Win 5 competitions' }, check: () => Object.values(game.competitions).reduce((s, c) => s + (c.wins || 0), 0) >= 5 },
  { id: 'first_staff', name: { es: 'Jefe', en: 'Boss' }, icon: '🤝', desc: { es: 'Contratá tu primer empleado', en: 'Hire your first employee' }, check: () => Object.values(game.staff).some(s => s.hired) },
  { id: 'full_staff', name: 'Dream Team', icon: '⭐', desc: { es: 'Contratá a todo el staff', en: 'Hire all the staff' }, check: () => STAFF.every(s => game.staff[s.id]?.hired) },
  { id: 'level_5', name: { es: 'Nivel 5', en: 'Level 5' }, icon: '📈', desc: { es: 'Llegá al nivel 5', en: 'Reach level 5' }, check: () => game.level >= 5 },
  { id: 'level_10', name: { es: 'Nivel 10', en: 'Level 10' }, icon: '🚀', desc: { es: 'Llegá al nivel 10', en: 'Reach level 10' }, check: () => game.level >= 10 },
  { id: 'level_20', name: { es: 'Nivel 20', en: 'Level 20' }, icon: '🏔️', desc: { es: 'Llegá al nivel 20', en: 'Reach level 20' }, check: () => game.level >= 20 },
  { id: 'first_prestige', name: { es: 'Primera Sucursal', en: 'First Branch' }, icon: '🏙️', desc: { es: 'Abrí tu segunda sucursal', en: 'Open your second branch' }, check: () => getTotalGymCount() >= 2 },
  { id: 'three_branches', name: { es: 'Cadena', en: 'Chain' }, icon: '🏢', desc: { es: 'Tené 3 gyms en tu imperio', en: 'Have 3 gyms in your empire' }, check: () => getTotalGymCount() >= 3 },
  { id: 'all_neighborhoods', name: { es: 'Rey de Buenos Aires', en: 'King of LA' }, icon: '👑', desc: { es: 'Tené un gym en cada barrio', en: 'Have a gym in every neighborhood' }, check: () => getTotalGymCount() >= 6 },
  { id: 'rep_100', name: { es: 'Conocido', en: 'Known' }, icon: '📣', desc: { es: 'Llegá a 100 de reputación', en: 'Reach 100 reputation' }, check: () => game.reputation >= 100 },
  { id: 'rep_1000', name: { es: 'Famoso', en: 'Famous' }, icon: '🌟', desc: { es: 'Llegá a 1000 de reputación', en: 'Reach 1000 reputation' }, check: () => game.reputation >= 1000 },
  { id: 'first_class', name: { es: 'Profe', en: 'Instructor' }, icon: '🧘', desc: { es: 'Dictá tu primera clase', en: 'Run your first class' }, check: () => game.stats.classesCompleted >= 1 },
  { id: 'ten_classes', name: { es: 'Instructor Pro', en: 'Pro Instructor' }, icon: '🏅', desc: { es: 'Completá 10 clases', en: 'Complete 10 classes' }, check: () => game.stats.classesCompleted >= 10 },
  { id: 'first_campaign', name: { es: 'En los Medios', en: 'In the Media' }, icon: '📢', desc: { es: 'Lanzá tu primera campaña de marketing', en: 'Launch your first marketing campaign' }, check: () => game.stats.campaignsLaunched >= 1 },
  { id: 'streak_7', name: { es: 'Semana Completa', en: 'Full Week' }, icon: '🔥', desc: { es: 'Mantené un streak de 7 días', en: 'Keep a 7-day streak' }, check: () => game.dailyBonus.streak >= 7 },
  { id: 'mission_master', name: { es: 'Misionero', en: 'Mission Runner' }, icon: '📋', desc: { es: 'Completá 10 misiones diarias', en: 'Complete 10 daily missions' }, check: () => game.stats.missionsCompleted >= 10 },
  { id: 'event_handler', name: { es: 'Solucionador', en: 'Problem Solver' }, icon: '⚡', desc: { es: 'Resolvé 10 eventos', en: 'Resolve 10 events' }, check: () => game.stats.eventsHandled >= 10 },
  { id: 'first_skill', name: { es: 'Investigador', en: 'Researcher' }, icon: '🔬', desc: { es: 'Investigá tu primera mejora', en: 'Research your first upgrade' }, check: () => game.stats.skillsResearched >= 1 },
  { id: 'skill_master', name: { es: 'Maestro Científico', en: 'Science Master' }, icon: '🧬', desc: { es: 'Investigá 8 mejoras', en: 'Research 8 upgrades' }, check: () => game.stats.skillsResearched >= 8 },
  { id: 'first_zone', name: { es: 'Expansionista', en: 'Expansionist' }, icon: '🏗️', desc: { es: 'Desbloqueá una nueva zona', en: 'Unlock a new zone' }, check: () => game.stats.zonesUnlocked >= 2 },
  { id: 'all_zones', name: { es: 'Magnate Inmobiliario', en: 'Real Estate Mogul' }, icon: '🏟️', desc: { es: 'Desbloqueá todas las zonas', en: 'Unlock all zones' }, check: () => game.stats.zonesUnlocked >= GYM_ZONES.length },
  { id: 'first_vip', name: { es: 'Trato VIP', en: 'VIP Treatment' }, icon: '⭐', desc: { es: 'Atendé a tu primer miembro VIP', en: 'Serve your first VIP member' }, check: () => game.stats.vipsServed >= 1 },
  { id: 'vip_magnet', name: { es: 'Imán de VIPs', en: 'VIP Magnet' }, icon: '🧲', desc: { es: 'Atendé a 10 miembros VIP', en: 'Serve 10 VIP members' }, check: () => game.stats.vipsServed >= 10 },
  { id: 'five_hundred_members', name: { es: 'Medio Millar', en: 'Five Hundred Strong' }, icon: '🏟️', desc: { es: 'Llegá a 500 miembros', en: 'Reach 500 members' }, check: () => game.members >= 500 },
  { id: 'ten_million', name: { es: 'Diez Millones', en: 'Ten Million' }, icon: '💎', desc: { es: 'Ganá $10,000,000 en total', en: 'Earn $10,000,000 total' }, check: () => game.totalMoneyEarned >= 10000000 },
  // Chaos mechanics
  { id: 'first_repair', name: { es: 'Técnico', en: 'Technician' }, icon: '🔧', desc: { es: 'Repará tu primer equipo roto', en: 'Repair your first broken equipment' }, check: () => game.stats.equipRepaired >= 1 },
  { id: 'repair_master', name: { es: 'Maestro Mecánico', en: 'Master Mechanic' }, icon: '⚙️', desc: { es: 'Repará 10 equipos', en: 'Repair 10 pieces of equipment' }, check: () => game.stats.equipRepaired >= 10 },
  { id: 'first_heal', name: { es: 'Doctor del Gym', en: 'Gym Doctor' }, icon: '💊', desc: { es: 'Curá a un empleado enfermo', en: 'Heal a sick employee' }, check: () => game.stats.staffHealed >= 1 },
  { id: 'survivor', name: { es: 'Sobreviviente', en: 'Survivor' }, icon: '🛡️', desc: { es: 'Soportá 20 roturas de equipo', en: 'Endure 20 equipment breakdowns' }, check: () => game.stats.equipBreakdowns >= 20 },
  // Construction & upgrades
  { id: 'property_owner', name: { es: 'Propietario', en: 'Property Owner' }, icon: '🏠', desc: { es: 'Comprá el local', en: 'Buy the property' }, check: () => game.ownProperty },
  { id: 'level_15', name: { es: 'Nivel 15', en: 'Level 15' }, icon: '⚡', desc: { es: 'Llegá al nivel 15', en: 'Reach level 15' }, check: () => game.level >= 15 },
  { id: 'level_25', name: { es: 'Nivel 25', en: 'Level 25' }, icon: '🔱', desc: { es: 'Llegá al nivel 25', en: 'Reach level 25' }, check: () => game.level >= 25 },
  // Staff training
  { id: 'train_staff', name: { es: 'Entrenador de Entrenadores', en: 'Trainer of Trainers' }, icon: '📚', desc: { es: 'Entrenrá un staff a nivel 3', en: 'Train a staff member to level 3' }, check: () => Object.values(game.staff).some(s => s.hired && s.level >= 3) },
  { id: 'max_staff_level', name: { es: 'Staff Élite', en: 'Elite Staff' }, icon: '🎓', desc: { es: 'Llevar un staff a nivel 5', en: 'Take a staff member to level 5' }, check: () => Object.values(game.staff).some(s => s.hired && s.level >= 5) },
  { id: 'hire_extra', name: { es: 'Duplicador', en: 'Duplicator' }, icon: '👯', desc: { es: 'Contratá un segundo empleado del mismo tipo', en: 'Hire a second employee of the same type' }, check: () => Object.values(game.staff).some(s => s.extras && s.extras.length >= 1) },
  // Skills
  { id: 'five_skills', name: { es: 'Investigador Avanzado', en: 'Advanced Researcher' }, icon: '🔬', desc: { es: 'Investigá 5 mejoras', en: 'Research 5 upgrades' }, check: () => game.stats.skillsResearched >= 5 },
  { id: 'fifteen_skills', name: { es: 'Científico Loco', en: 'Mad Scientist' }, icon: '🧪', desc: { es: 'Investigá 15 mejoras', en: 'Research 15 upgrades' }, check: () => game.stats.skillsResearched >= 15 },
  { id: 'all_skills', name: { es: 'Omnisciente', en: 'Omniscient' }, icon: '🧠', desc: { es: 'Investigá las 30 mejoras', en: 'Research all 30 upgrades' }, check: () => game.stats.skillsResearched >= 30 },
  // Competition mastery
  { id: 'ten_comp_wins', name: { es: 'Veterano', en: 'Veteran' }, icon: '🎖️', desc: { es: 'Ganá 10 competencias', en: 'Win 10 competitions' }, check: () => game.stats.competitionsWon >= 10 },
  { id: 'fifty_comp_wins', name: { es: 'Leyenda', en: 'Legend' }, icon: '🏅', desc: { es: 'Ganá 50 competencias', en: 'Win 50 competitions' }, check: () => game.stats.competitionsWon >= 50 },
  { id: 'world_champ', name: { es: 'Campeón Mundial', en: 'World Champion' }, icon: '🌍', desc: { es: 'Ganá el Mundial de Pesas', en: 'Win the World Weightlifting Championship' }, check: () => (game.competitions.world?.wins || 0) >= 1 },
  // Rivals
  { id: 'first_rival', name: { es: 'Rival Derrotado', en: 'Rival Defeated' }, icon: '💀', desc: { es: 'Derrotá a tu primer rival', en: 'Defeat your first rival' }, check: () => game.stats.rivalsDefeated >= 1 },
  { id: 'all_rivals', name: { es: 'Monopolio Local', en: 'Local Monopoly' }, icon: '🦈', desc: { es: 'Derrotá a todos los rivales', en: 'Defeat all rivals' }, check: () => game.stats.rivalsDefeated >= 6 },
  // Money milestones
  { id: 'hundred_million', name: { es: 'Cien Millones', en: 'Hundred Million' }, icon: '💸', desc: { es: 'Ganá $100,000,000 en total', en: 'Earn $100,000,000 total' }, check: () => game.totalMoneyEarned >= 100000000 },
  { id: 'billion', name: { es: 'Billonario', en: 'Billionaire' }, icon: '🏦', desc: { es: 'Ganá $1,000,000,000 en total', en: 'Earn $1,000,000,000 total' }, check: () => game.totalMoneyEarned >= 1000000000 },
  // Supplements
  { id: 'supp_addict', name: { es: 'Suplementado', en: 'Supplemented' }, icon: '💉', desc: { es: 'Comprá 20 suplementos', en: 'Buy 20 supplements' }, check: () => game.stats.supplementsBought >= 20 },
  // Rep
  { id: 'rep_5000', name: { es: 'Ícono', en: 'Icon' }, icon: '🌟', desc: { es: 'Llegá a 5000 de reputación', en: 'Reach 5000 reputation' }, check: () => game.reputation >= 5000 },
  { id: 'rep_10000', name: { es: 'Leyenda del Fitness', en: 'Fitness Legend' }, icon: '👑', desc: { es: 'Llegá a 10000 de reputación', en: 'Reach 10000 reputation' }, check: () => game.reputation >= 10000 },
  // Playtime
  { id: 'play_1h', name: { es: 'Enganchado', en: 'Hooked' }, icon: '⏰', desc: { es: 'Jugá 1 hora en total', en: 'Play 1 hour total' }, check: () => game.stats.totalPlayTime >= 3600 },
  { id: 'play_10h', name: { es: 'Adicto al Gym', en: 'Gym Addict' }, icon: '🕐', desc: { es: 'Jugá 10 horas en total', en: 'Play 10 hours total' }, check: () => game.stats.totalPlayTime >= 36000 },
  // Classes
  { id: 'fifty_classes', name: { es: 'Profesor Titular', en: 'Head Instructor' }, icon: '🎓', desc: { es: 'Completá 50 clases', en: 'Complete 50 classes' }, check: () => game.stats.classesCompleted >= 50 },
  // Members
  { id: 'thousand_members', name: { es: 'Mil Miembros', en: 'A Thousand Members' }, icon: '🏟️', desc: { es: 'Llegá a 1000 miembros', en: 'Reach 1000 members' }, check: () => game.members >= 1000 },
  // Champion
  { id: 'champion_recruit', name: { es: 'El Elegido', en: 'The Chosen One' }, icon: '🏅', desc: { es: 'Reclutá a tu primer campeón', en: 'Recruit your first champion' }, check: () => game.champion && game.champion.recruited },
  { id: 'champion_lvl5', name: { es: 'Contendiente', en: 'Contender' }, icon: '🥊', desc: { es: 'Subí tu campeón a nivel 5', en: 'Take your champion to level 5' }, check: () => game.champion && game.champion.level >= 5 },
  { id: 'champion_lvl10', name: { es: 'Profesional', en: 'Professional' }, icon: '🏆', desc: { es: 'Subí tu campeón a nivel 10', en: 'Take your champion to level 10' }, check: () => game.champion && game.champion.level >= 10 },
  { id: 'champion_bestia', name: { es: 'La Bestia', en: 'The Beast' }, icon: '💪', desc: { es: 'Tu campeón llegó a etapa Bestia', en: 'Your champion reached Beast stage' }, check: () => game.champion && game.champion.recruited && (game.champion.stats.fuerza + game.champion.stats.resistencia + game.champion.stats.velocidad + game.champion.stats.tecnica) >= 200 },
  { id: 'champion_wins3', name: { es: 'Racha Ganadora', en: 'Winning Streak' }, icon: '🔥', desc: { es: 'Ganá 3 competencias con tu campeón', en: 'Win 3 competitions with your champion' }, check: () => game.stats.championWins >= 3 },
  { id: 'champion_equipped', name: { es: 'Full Equipo', en: 'Fully Equipped' }, icon: '⚔️', desc: { es: 'Equipá las 4 ranuras del campeón', en: 'Fill all 4 of the champion\'s slots' }, check: () => game.champion && game.champion.equipment && game.champion.equipment.hands && game.champion.equipment.waist && game.champion.equipment.feet && game.champion.equipment.head },
  { id: 'grand_first_win', name: { es: 'El Golpe', en: 'The Big Score' }, icon: '🌎', desc: { es: 'Ganá tu primer Gran Torneo', en: 'Win your first Grand Tournament' }, check: () => (game.stats.grandWins || 0) >= 1 },
  { id: 'grand_mundial', name: { es: 'Cima del Mundo', en: 'Top of the World' }, icon: '🌍', desc: { es: 'Ganá el Mundial de Leyendas', en: 'Win the Legends World Cup' }, check: () => game.grandTournaments && (game.grandTournaments.mundial_leyendas?.wins || 0) >= 1 },
  { id: 'opp_first_win', name: { es: 'Negociante', en: 'Dealmaker' }, icon: '💼', desc: { es: 'Cerrá tu primer negocio arriesgado', en: 'Close your first risky venture' }, check: () => (game.stats.oppWins || 0) >= 1 },
  { id: 'opp_inmobiliaria', name: { es: 'El Tiburón', en: 'The Shark' }, icon: '🦈', desc: { es: 'Ganá una Inversión Inmobiliaria', en: 'Win a Real Estate Investment' }, check: () => game.opportunities && (game.opportunities.inmobiliaria?.wins || 0) >= 1 },
  // Decoration & Profile
  { id: 'first_decoration', name: { es: 'Decorador', en: 'Decorator' }, icon: '🎨', desc: { es: 'Comprá tu primera decoración', en: 'Buy your first decoration' }, check: () => game.decoration && Object.keys(game.decoration.items || {}).length >= 1 },
  { id: 'five_decorations', name: { es: 'Diseñador de Interiores', en: 'Interior Designer' }, icon: '🏠', desc: { es: 'Comprá 5 decoraciones', en: 'Buy 5 decorations' }, check: () => game.decoration && Object.keys(game.decoration.items || {}).length >= 5 },
  { id: 'all_decorations', name: { es: 'Gym Completo', en: 'Fully Decked Gym' }, icon: '🖼️', desc: { es: 'Comprá las 10 decoraciones', en: 'Buy all 10 decorations' }, check: () => game.decoration && Object.keys(game.decoration.items || {}).length >= 10 },
  { id: 'three_themes', name: 'Fashionista', icon: '🌈', desc: { es: 'Desbloqueá 3 temas visuales', en: 'Unlock 3 visual themes' }, check: () => game.decoration && (game.decoration.unlockedThemes || []).length >= 3 },
  { id: 'set_title', name: { es: 'Identificado', en: 'Identified' }, icon: '👤', desc: { es: 'Elegí un título activo para tu perfil', en: 'Pick an active title for your profile' }, check: () => game.profile && game.profile.activeTitle && game.profile.activeTitle !== 'principiante' },
  { id: 'iron_legend', name: 'Iron Legend', icon: '🔥', desc: { es: 'Obtené el título Iron Legend', en: 'Earn the Iron Legend title' }, check: () => game.level >= 25 && game.totalMoneyEarned >= 10000000 && game.stats.championWins >= 50 },
  // Instructors
  { id: 'first_instructor', name: { es: 'Primer Profe', en: 'First Coach' }, icon: '👨‍🏫', desc: { es: 'Contratá tu primer instructor de clase', en: 'Hire your first class instructor' }, check: () => Object.values(game.instructors).some(i => i.hired) },
  { id: 'all_instructors', name: { es: 'Plantel Completo', en: 'Full Roster' }, icon: '👨‍🏫', desc: { es: 'Contratá los 8 instructores', en: 'Hire all 8 instructors' }, check: () => typeof CLASS_INSTRUCTORS !== 'undefined' && CLASS_INSTRUCTORS.every(i => game.instructors[i.id]?.hired) },
  { id: 'max_instructor', name: { es: 'Profe Nivel 5', en: 'Level 5 Coach' }, icon: '⭐', desc: { es: 'Llevá a un instructor al nivel máximo', en: 'Take an instructor to max level' }, check: () => Object.values(game.instructors).some(i => i.hired && i.level >= 5) },
];

const GYM_CLASSES = [
  { id: 'yoga', name: 'Yoga', icon: '🧘', desc: { es: 'Flexibilidad y paz mental.', en: 'Flexibility and peace of mind.' }, duration: 120, income: 200, cost: 80, xp: 40, rep: 5, reqLevel: 2, cooldown: 600 },
  { id: 'spinning', name: 'Spinning', icon: '🚴', desc: { es: 'Cardio intenso sobre ruedas.', en: 'Intense cardio on wheels.' }, duration: 90, income: 300, cost: 130, xp: 50, rep: 8, reqLevel: 3, cooldown: 480, reqEquipment: 'treadmill' },
  { id: 'pilates', name: 'Pilates', icon: '🤸', desc: { es: 'Core y control corporal.', en: 'Core and body control.' }, duration: 120, income: 350, cost: 150, xp: 45, rep: 7, reqLevel: 4, cooldown: 600 },
  { id: 'zumba', name: 'Zumba', icon: '💃', desc: { es: 'Bailá y entrenate al mismo tiempo.', en: 'Dance and work out at the same time.' }, duration: 90, income: 350, cost: 140, xp: 45, rep: 10, reqLevel: 4, cooldown: 540 },
  { id: 'hiit', name: 'HIIT', icon: '💥', desc: { es: 'Intervalos de alta intensidad. Quemá todo.', en: 'High-intensity intervals. Burn it all.' }, duration: 60, income: 400, cost: 200, xp: 60, rep: 10, reqLevel: 5, cooldown: 360 },
  { id: 'boxing_class', name: { es: 'Boxeo Fitness', en: 'Fitness Boxing' }, icon: '🥊', desc: { es: 'Golpeá la bolsa, liberá stress.', en: 'Hit the bag, blow off steam.' }, duration: 75, income: 500, cost: 280, xp: 70, rep: 12, reqLevel: 7, cooldown: 500, reqEquipment: 'boxing' },
  { id: 'crossfit_class', name: { es: 'WOD CrossFit', en: 'CrossFit WOD' }, icon: '🏋️', desc: { es: 'Workout Of the Day. Intenso.', en: 'Workout Of the Day. Intense.' }, duration: 60, income: 600, cost: 350, xp: 80, rep: 15, reqLevel: 9, cooldown: 400, reqEquipment: 'crossfit' },
  { id: 'swimming', name: { es: 'Natación Guiada', en: 'Guided Swimming' }, icon: '🏊', desc: { es: 'Técnica y resistencia en el agua.', en: 'Technique and endurance in the water.' }, duration: 90, income: 700, cost: 400, xp: 90, rep: 18, reqLevel: 11, cooldown: 600, reqEquipment: 'pool' },
];

const CLASS_INSTRUCTORS = [
  { id: 'yoga',           name: { es: 'Profe de Yoga', en: 'Yoga Instructor' },      icon: '🧘', hireCost: 300,   upgradeMult: 1.5, commission: 0.15, reqLevel: 2 },
  { id: 'spinning',       name: { es: 'Profe de Spinning', en: 'Spinning Instructor' },  icon: '🚴', hireCost: 600,   upgradeMult: 1.5, commission: 0.15, reqLevel: 3 },
  { id: 'pilates',        name: { es: 'Profe de Pilates', en: 'Pilates Instructor' },   icon: '🤸', hireCost: 1000,  upgradeMult: 1.5, commission: 0.15, reqLevel: 4 },
  { id: 'zumba',          name: { es: 'Profe de Zumba', en: 'Zumba Instructor' },     icon: '💃', hireCost: 1000,  upgradeMult: 1.5, commission: 0.15, reqLevel: 4 },
  { id: 'hiit',           name: { es: 'Profe de HIIT', en: 'HIIT Instructor' },      icon: '💥', hireCost: 2000,  upgradeMult: 1.5, commission: 0.15, reqLevel: 5 },
  { id: 'boxing_class',   name: { es: 'Profe de Boxeo', en: 'Boxing Instructor' },    icon: '🥊', hireCost: 5000,  upgradeMult: 1.5, commission: 0.15, reqLevel: 7 },
  { id: 'crossfit_class', name: { es: 'Profe de CrossFit', en: 'CrossFit Instructor' },  icon: '🏋️', hireCost: 12000, upgradeMult: 1.5, commission: 0.15, reqLevel: 9 },
  { id: 'swimming',       name: { es: 'Profe de Natación', en: 'Swimming Instructor' },  icon: '🏊', hireCost: 25000, upgradeMult: 1.5, commission: 0.15, reqLevel: 11 },
];

const MARKETING_CAMPAIGNS = [
  // ===== ALWAYS-ON (toggle ON/OFF — daily cost, continuous generation) =====
  { id: 'flyers', name: 'Flyers', icon: '📄', type: 'always_on',
    desc: { es: 'Repartir volantes por el barrio. Bajo costo, flujo constante de nuevos socios.', en: 'Hand out flyers around the neighborhood. Low cost, steady flow of new members.' },
    costPerDay: 120, membersPerDay: 3, repPerDay: 2, reqLevel: 1 },
  { id: 'whatsapp', name: { es: 'Difusión WhatsApp', en: 'WhatsApp Broadcast' }, icon: '💬', type: 'always_on',
    desc: { es: 'Grupo de difusión activo. El boca a boca digital que nunca para.', en: 'An active broadcast group. The digital word of mouth that never stops.' },
    costPerDay: 300, membersPerDay: 6, repPerDay: 4, reqLevel: 2 },
  { id: 'instagram', name: 'Instagram Ads', icon: '📸', type: 'always_on',
    desc: { es: 'Posteos y stories patrocinadas. Alcance constante en redes sociales.', en: 'Sponsored posts and stories. Constant reach on social media.' },
    costPerDay: 500, membersPerDay: 10, repPerDay: 7, reqLevel: 3 },
  { id: 'google_ads', name: 'Google Ads', icon: '🔍', type: 'always_on',
    desc: { es: 'Aparecer primero en búsquedas. Alto intent de compra, flujo diario garantizado.', en: 'Show up first in searches. High purchase intent, guaranteed daily flow.' },
    costPerDay: 1200, membersPerDay: 18, repPerDay: 12, reqLevel: 5 },
  // ===== BURST (one-time event with cooldown) =====
  { id: 'youtube', name: { es: 'Video YouTube', en: 'YouTube Video' }, icon: '🎥', type: 'burst',
    desc: { es: 'Tour del gym que se hace viral. Genera un pico masivo de nuevos socios.', en: 'A gym tour that goes viral. Drives a massive spike of new members.' },
    cost: 5000, membersBoost: 40, duration: 300, repBoost: 35, cooldown: 300, reqLevel: 7 },
  { id: 'radio', name: { es: 'Publicidad en Radio', en: 'Radio Ad' }, icon: '📻', type: 'burst',
    desc: { es: 'Spot radial en hora pico. Llega a toda la ciudad en pocos días.', en: 'A radio spot in prime time. Reaches the whole city in a few days.' },
    cost: 10000, membersBoost: 60, duration: 300, repBoost: 50, cooldown: 360, reqLevel: 9 },
  { id: 'tv', name: { es: 'Spot de TV', en: 'TV Spot' }, icon: '📺', type: 'burst',
    desc: { es: 'Publicidad televisiva. El big game del marketing local.', en: 'A television ad. The big game of local marketing.' },
    cost: 30000, membersBoost: 110, duration: 600, repBoost: 90, cooldown: 600, reqLevel: 12 },
  { id: 'celebrity', name: { es: 'Sponsor Celebridad', en: 'Celebrity Sponsor' }, icon: '🌟', type: 'burst',
    desc: { es: 'Un famoso entrena en tu gym. Todo el mundo habla durante días.', en: 'A celebrity trains at your gym. Everyone talks about it for days.' },
    cost: 80000, membersBoost: 220, duration: 900, repBoost: 220, cooldown: 900, reqLevel: 15 },
  { id: 'patrocinio', name: { es: 'Patrocinio Corporativo', en: 'Corporate Sponsorship' }, icon: '🏢', type: 'burst',
    desc: { es: 'Una empresa grande usa tu gym para sus empleados. Contrato de imagen masivo.', en: 'A big company uses your gym for its employees. A massive image deal.' },
    cost: 200000, membersBoost: 400, duration: 1200, repBoost: 400, cooldown: 1800, reqLevel: 19 },
  { id: 'gala', name: { es: 'Gala de Apertura', en: 'Grand Opening Gala' }, icon: '🎪', type: 'burst',
    desc: { es: 'Evento masivo con prensa, influencers y streamers. El gym explota de gente.', en: 'A huge event with press, influencers and streamers. The gym is packed.' },
    cost: 500000, membersBoost: 800, duration: 2400, repBoost: 800, cooldown: 3600, reqLevel: 23 },
];

const RANDOM_EVENTS = [
  { id:'inspection', icon:'🏛️', title:{ es: 'Inspección Municipal', en: 'City Inspection' }, minLevel:1,
    desc:{ es: 'Un inspector del municipio vino a revisar las instalaciones. Tus decisiones afectan tu reputación.', en: 'A city inspector came to check the facilities. Your decisions affect your reputation.' },
    choices:[
      { text:{ es: 'Mejorar instalaciones', en: 'Upgrade the facilities' }, hint:{ es: 'Inversión segura que mejora tu imagen.', en: 'A safe investment that improves your image.' }, money:-1, rep:2, xp:1 },
      { text:{ es: 'Pagar la multa', en: 'Pay the fine' }, hint:{ es: 'Solución rápida, te sacás el problema de encima.', en: 'Quick fix, gets the problem off your plate.' }, money:-1 },
      { text:{ es: 'Ignorar al inspector', en: 'Ignore the inspector' }, hint:{ es: '⚠️ Riesgoso. Daña tu reputación.', en: '⚠️ Risky. Damages your reputation.' }, rep:-1 },
    ]},
  { id:'celebrity_visit', icon:'🌟', title:{ es: 'Visita de un Famoso', en: 'Celebrity Visit' }, minLevel:3,
    desc:{ es: 'Un influencer fitness quiere entrenar en tu gym hoy. ¿Cómo lo manejás?', en: 'A fitness influencer wants to train at your gym today. How do you handle it?' },
    choices:[
      { text:{ es: 'Dejarlo entrenar gratis', en: 'Let them train for free' }, hint:{ es: 'Su audiencia va a conocer tu gym. Boom de reputación.', en: 'Their audience will hear about your gym. Reputation boom.' }, rep:3, xp:2 },
      { text:{ es: 'Cobrarle membresía VIP', en: 'Charge them a VIP membership' }, hint:{ es: 'Ganancia inmediata, menos impacto en redes.', en: 'Immediate profit, less social media impact.' }, money:2, rep:1 },
    ]},
  { id:'broken_equipment', icon:'🔧', title:{ es: 'Equipo Roto', en: 'Broken Equipment' }, minLevel:2,
    desc:{ es: 'Se rompió una máquina y los miembros están molestos.', en: 'A machine broke down and the members are upset.' },
    choices:[
      { text:{ es: 'Reparar inmediatamente', en: 'Repair immediately' }, hint:{ es: 'Demostrás que te importa.', en: 'Shows you care.' }, money:-1, rep:1 },
      { text:{ es: 'Cartel de fuera de servicio', en: 'Out-of-service sign' }, hint:{ es: '⚠️ Barato pero los miembros lo notan.', en: '⚠️ Cheap, but the members notice.' }, rep:-1 },
      { text:{ es: 'Upgrade a equipo nuevo', en: 'Upgrade to new equipment' }, hint:{ es: 'Inversión fuerte, gran impacto positivo.', en: 'Big investment, great positive impact.' }, money:-2, rep:3, xp:2 },
    ]},
  { id:'sponsor_offer', icon:'💼', title:{ es: 'Oferta de Sponsor', en: 'Sponsor Offer' }, minLevel:4,
    desc:{ es: 'Una marca de suplementos quiere patrocinar tu gym a cambio de exclusividad.', en: 'A supplement brand wants to sponsor your gym in exchange for exclusivity.' },
    choices:[
      { text:{ es: 'Aceptar el sponsoreo', en: 'Accept the sponsorship' }, hint:{ es: 'Ganancia segura + experiencia.', en: 'Safe profit + experience.' }, money:2, xp:1 },
      { text:{ es: 'Negociar mejor deal', en: 'Negotiate a better deal' }, hint:{ es: '🎲 Riesgo/recompensa: duplicás o te vas con las manos vacías.', en: '🎲 Risk/reward: you double it or walk away empty-handed.' }, gamble:{ p:0.5, win:{ money:3, xp:1 }, lose:{} } },
      { text:{ es: 'Rechazar (mantener libertad)', en: 'Decline (keep your freedom)' }, hint:{ es: 'Tu gym mantiene su identidad. Bonus de reputación.', en: 'Your gym keeps its identity. Reputation bonus.' }, rep:2 },
    ]},
  { id:'group_discount', icon:'👥', title:{ es: 'Grupo Corporativo', en: 'Corporate Group' }, minLevel:3,
    desc:{ es: 'Una empresa quiere membresías grupales con descuento para sus empleados.', en: 'A company wants discounted group memberships for its employees.' },
    choices:[
      { text:{ es: 'Aceptar con descuento', en: 'Accept with a discount' }, hint:{ es: 'Muchos miembros nuevos de golpe + algo de plata.', en: 'Lots of new members at once + some cash.' }, members:2, money:1 },
      { text:{ es: 'Precio completo o nada', en: 'Full price or nothing' }, hint:{ es: '🎲 Difícil que acepten, pero pagás más por miembro.', en: '🎲 Hard to get them to agree, but you earn more per member.' }, gamble:{ p:0.35, win:{ members:1, money:2 }, lose:{} } },
    ]},
  { id:'competition_invite', icon:'🏆', title:{ es: 'Invitación a Exhibición', en: 'Exhibition Invite' }, minLevel:5,
    desc:{ es: 'Te invitan a una exhibición de fuerza en un evento local. Gran oportunidad de marketing.', en: 'You\'re invited to a strength exhibition at a local event. A great marketing opportunity.' },
    choices:[
      { text:{ es: 'Participar personalmente', en: 'Take part personally' }, hint:{ es: 'Máximo impacto. Tu cara representa el gym.', en: 'Maximum impact. Your face represents the gym.' }, rep:3, xp:3 },
      { text:{ es: 'Enviar al mejor miembro', en: 'Send your best member' }, hint:{ es: 'Buen resultado con menor impacto personal.', en: 'Good result with less personal impact.' }, rep:2, xp:2 },
    ]},
  { id:'water_leak', icon:'💧', title:{ es: 'Filtración de Agua', en: 'Water Leak' }, minLevel:1,
    desc:{ es: 'Hay una filtración en el techo. El agua gotea sobre las máquinas.', en: 'There\'s a leak in the roof. Water is dripping onto the machines.' },
    choices:[
      { text:{ es: 'Arreglar ya', en: 'Fix it now' }, hint:{ es: 'Resolvelo antes de que empeore.', en: 'Take care of it before it gets worse.' }, money:-1, rep:1 },
      { text:{ es: 'Dejarlo para después', en: 'Leave it for later' }, hint:{ es: '⚠️ Muy riesgoso. Los miembros van a hablar mal.', en: '⚠️ Very risky. The members will talk.' }, rep:-2 },
    ]},
  { id:'fitness_challenge', icon:'🎯', title:{ es: 'Desafío Fitness Viral', en: 'Viral Fitness Challenge' }, minLevel:2,
    desc:{ es: 'Un desafío de fitness se hizo viral en TikTok. Tu gym podría sumarse.', en: 'A fitness challenge went viral on TikTok. Your gym could jump in.' },
    choices:[
      { text:{ es: 'Organizar el desafío en el gym', en: 'Host the challenge at the gym' }, hint:{ es: 'Atrae miembros nuevos y sube reputación.', en: 'Attracts new members and raises reputation.' }, money:-1, members:2, rep:2, xp:2 },
      { text:{ es: 'Filmar y subir a redes', en: 'Film it and post online' }, hint:{ es: 'Sin costo. Buen marketing gratis.', en: 'No cost. Good free marketing.' }, rep:1, xp:1 },
      { text:{ es: 'Ignorarlo', en: 'Ignore it' }, hint:{ es: 'Oportunidad perdida, pero no te afecta.', en: 'A missed opportunity, but no harm done.' }, },
    ]},
  { id:'power_outage', icon:'⚡', title:{ es: 'Corte de Luz', en: 'Power Outage' }, minLevel:3,
    desc:{ es: 'Se cortó la luz en el barrio. Tu gym está a oscuras.', en: 'The power went out in the neighborhood. Your gym is in the dark.' },
    choices:[
      { text:{ es: 'Comprar generador', en: 'Buy a generator' }, hint:{ es: 'Inversión grande pero gran reputación.', en: 'Big investment but great reputation.' }, money:-2, rep:3, xp:2 },
      { text:{ es: 'Entrenar a la luz de velas', en: 'Train by candlelight' }, hint:{ es: '🎲 Creativo. Puede salir divertido... o peligroso.', en: '🎲 Creative. Could be fun... or dangerous.' }, gamble:{ p:0.7, win:{ rep:1, xp:1 }, lose:{ rep:-1, members:-1 } } },
      { text:{ es: 'Cerrar por hoy', en: 'Close for the day' }, hint:{ es: '⚠️ Fácil, pero los miembros se van a otro gym.', en: '⚠️ Easy, but the members go to another gym.' }, rep:-3 },
    ]},
  { id:'member_complaint', icon:'😤', title:{ es: 'Queja de Miembro Antiguo', en: 'Longtime Member Complaint' }, minLevel:2,
    desc:{ es: 'Un miembro con mucha antigüedad amenaza con irse a la competencia.', en: 'A longtime member is threatening to leave for the competition.' },
    choices:[
      { text:{ es: 'Ofrecerle un mes gratis', en: 'Offer them a free month' }, hint:{ es: 'Lo retiene y mejora la percepción.', en: 'Retains them and improves perception.' }, money:-1, rep:2 },
      { text:{ es: 'Escuchar y prometer mejoras', en: 'Listen and promise improvements' }, hint:{ es: 'Lo calma por ahora.', en: 'Calms them down for now.' }, rep:1 },
      { text:{ es: 'Dejarlo ir', en: 'Let them go' }, hint:{ es: '⚠️ Puede llevarse a otros con él.', en: '⚠️ They might take others with them.' }, members:-1, rep:-2 },
    ]},
  { id:'equipment_theft', icon:'🦹', title:{ es: 'Robo en el Gym', en: 'Gym Burglary' }, minLevel:3,
    desc:{ es: 'Entraron a robar de noche. Faltan pesas y accesorios.', en: 'Someone broke in overnight. Weights and accessories are missing.' },
    choices:[
      { text:{ es: 'Instalar cámaras de seguridad', en: 'Install security cameras' }, hint:{ es: 'Previene futuros robos y da tranquilidad.', en: 'Prevents future thefts and gives peace of mind.' }, money:-2, rep:2, xp:2 },
      { text:{ es: 'Hacer la denuncia policial', en: 'File a police report' }, hint:{ es: 'Trámite burocrático, no soluciona la inseguridad.', en: 'Bureaucratic paperwork, doesn\'t fix the security issue.' }, money:-1 },
      { text:{ es: 'No hacer nada', en: 'Do nothing' }, hint:{ es: '⚠️ Los miembros se sienten inseguros y se van.', en: '⚠️ The members feel unsafe and leave.' }, rep:-3, members:-1 },
    ]},
  { id:'flu_outbreak', icon:'🤒', title:{ es: 'Brote de Gripe', en: 'Flu Outbreak' }, minLevel:2,
    desc:{ es: 'Varios miembros se enfermaron. Hay riesgo de contagio.', en: 'Several members got sick. There\'s a risk of contagion.' },
    choices:[
      { text:{ es: 'Desinfección profesional', en: 'Professional disinfection' }, hint:{ es: 'Los miembros lo agradecen mucho.', en: 'The members really appreciate it.' }, money:-2, rep:2, xp:1 },
      { text:{ es: 'Poner alcohol en gel', en: 'Put out hand sanitizer' }, hint:{ es: 'Mínimo esfuerzo, algo es algo.', en: 'Minimal effort, but something is something.' }, money:-1, rep:1 },
      { text:{ es: 'Esperar que pase', en: 'Wait it out' }, hint:{ es: '⚠️ Los sanos empiezan a irse también.', en: '⚠️ The healthy ones start leaving too.' }, members:-1, rep:-2 },
    ]},
  { id:'negative_review', icon:'📱', title:{ es: 'Reseña Negativa Viral', en: 'Viral Negative Review' }, minLevel:4,
    desc:{ es: 'Un ex-miembro publicó una reseña de 1 estrella que se hizo viral.', en: 'A former member posted a 1-star review that went viral.' },
    choices:[
      { text:{ es: 'Responder profesionalmente', en: 'Respond professionally' }, hint:{ es: 'Mostrás madurez. La mejor estrategia.', en: 'Shows maturity. The best strategy.' }, rep:1, xp:1 },
      { text:{ es: 'Campaña de reseñas positivas', en: 'Positive review campaign' }, hint:{ es: 'Pedís a miembros actuales que dejen buenas reseñas.', en: 'Ask current members to leave good reviews.' }, money:-1, rep:3, xp:2 },
      { text:{ es: 'Ignorarlo', en: 'Ignore it' }, hint:{ es: '⚠️ El algoritmo prioriza la reseña negativa.', en: '⚠️ The algorithm prioritizes the negative review.' }, rep:-2 },
    ]},
  { id:'gym_tournament', icon:'🏋️', title:{ es: 'Torneo en Tu Gym', en: 'Tournament at Your Gym' }, minLevel:6,
    desc:{ es: 'Una federación quiere organizar un torneo amateur en tus instalaciones.', en: 'A federation wants to host an amateur tournament at your facilities.' },
    choices:[
      { text:{ es: 'Organizar el torneo', en: 'Host the tournament' }, hint:{ es: 'Inversión que se paga sola: el gym se llena.', en: 'An investment that pays for itself: the gym fills up.' }, money:2, rep:3, xp:3 },
      { text:{ es: 'Cobrar entrada y comisión', en: 'Charge entry and commission' }, hint:{ es: 'Menos trabajo, ganancia segura.', en: 'Less work, safe profit.' }, money:2, rep:1 },
    ]},
  { id:'supplier_deal', icon:'📦', title:{ es: 'Oferta de Proveedor', en: 'Supplier Offer' }, minLevel:5,
    desc:{ es: 'Un proveedor te ofrece un lote de equipamiento con descuento.', en: 'A supplier offers you a batch of equipment at a discount.' },
    choices:[
      { text:{ es: 'Comprar el lote', en: 'Buy the batch' }, hint:{ es: 'Mejora la calidad general del gym.', en: 'Improves the gym\'s overall quality.' }, money:-2, rep:3, xp:2 },
      { text:{ es: 'Negociar financiación', en: 'Negotiate financing' }, hint:{ es: 'Pagás menos ahora, menor impacto.', en: 'Pay less now, smaller impact.' }, money:-1, rep:2, xp:1 },
      { text:{ es: 'No me interesa', en: 'Not interested' }, hint:{ es: 'Sin costo, sin beneficio.', en: 'No cost, no benefit.' }, },
    ]},
  { id:'journalist_visit', icon:'📰', title:{ es: 'Nota Periodística', en: 'Press Feature' }, minLevel:5,
    desc:{ es: 'Un periodista local quiere hacer una nota sobre tu gym.', en: 'A local journalist wants to do a feature on your gym.' },
    choices:[
      { text:{ es: 'Dar la entrevista', en: 'Do the interview' }, hint:{ es: 'Publicidad gratuita, gran exposición.', en: 'Free publicity, great exposure.' }, rep:3, members:1, xp:2 },
      { text:{ es: 'Pagar por publicidad extra', en: 'Pay for extra advertising' }, hint:{ es: 'Nota + media página en el diario. Máximo impacto.', en: 'Feature + half a page in the paper. Maximum impact.' }, money:-2, rep:3, members:2, xp:3 },
    ]},
  { id:'staff_burnout', icon:'😩', title:{ es: 'Burnout del Staff', en: 'Staff Burnout' }, minLevel:5,
    desc:{ es: 'Tu equipo está agotado. Varios empleados se quejan del ritmo.', en: 'Your team is exhausted. Several employees are complaining about the pace.' },
    choices:[
      { text:{ es: 'Día de spa para el staff', en: 'Spa day for the staff' }, hint:{ es: 'Mejora el ánimo y cura a los enfermos.', en: 'Lifts morale and heals the sick ones.' }, money:-2, rep:2, xp:2, special:'curestaff' },
      { text:'Pizza party', hint:{ es: 'Barato pero apreciado.', en: 'Cheap but appreciated.' }, money:-1, rep:1 },
      { text:{ es: 'Les decís que aguanten', en: 'Tell them to tough it out' }, hint:{ es: '⚠️ Riesgo de que se enfermen más seguido.', en: '⚠️ Risk that they get sick more often.' }, rep:-2 },
    ]},
  { id:'supplement_deal', icon:'🧪', title:{ es: 'Mayorista de Suplementos', en: 'Supplement Wholesaler' }, minLevel:6,
    desc:{ es: 'Un distribuidor te ofrece suplementos a precio de costo.', en: 'A distributor offers you supplements at cost.' },
    choices:[
      { text:{ es: 'Comprar stock completo', en: 'Buy the full stock' }, hint:{ es: 'Activa un suplemento gratis al azar.', en: 'Activates a random free supplement.' }, money:-3, xp:1, special:'randomsupp' },
      { text:{ es: 'Revender con ganancia', en: 'Resell at a profit' }, hint:{ es: 'Negocio rápido, plata segura.', en: 'Quick business, safe cash.' }, money:2 },
    ]},
  { id:'construction_delay', icon:'🚧', title:{ es: 'Problemas con la Obra', en: 'Construction Problems' }, minLevel:4,
    desc:{ es: 'El proveedor de materiales se atrasó y complica todo.', en: 'The materials supplier fell behind and it\'s complicating everything.' },
    choices:[
      { text:{ es: 'Buscar otro proveedor', en: 'Find another supplier' }, hint:{ es: 'Más caro pero no perdés tiempo.', en: 'More expensive but you don\'t lose time.' }, money:-2, rep:2, xp:1 },
      { text:{ es: 'Esperar pacientemente', en: 'Wait patiently' }, hint:{ es: '⚠️ Los miembros se impacientan.', en: '⚠️ The members get impatient.' }, rep:-1 },
    ]},
  { id:'rival_sabotage', icon:'🕵️', title:{ es: 'Sabotaje del Rival', en: 'Rival Sabotage' }, minLevel:7,
    desc:{ es: 'Un rival dejó reseñas falsas y volantes difamando tu gym.', en: 'A rival left fake reviews and flyers smearing your gym.' },
    choices:[
      { text:{ es: 'Campaña de contraataque', en: 'Counterattack campaign' }, hint:{ es: 'Marketing agresivo. Neutraliza y gana miembros.', en: 'Aggressive marketing. Neutralizes it and gains members.' }, money:-3, rep:3, members:2, xp:2 },
      { text:{ es: 'Demandar por difamación', en: 'Sue for defamation' }, hint:{ es: 'Proceso largo pero sentás precedente.', en: 'A long process but you set a precedent.' }, money:-1, rep:2, xp:3 },
      { text:{ es: 'Ignorar y seguir laburando', en: 'Ignore it and keep working' }, hint:{ es: '⚠️ Perdés miembros.', en: '⚠️ You lose members.' }, members:-2, rep:-2 },
    ]},
  { id:'training_seminar', icon:'🎓', title:{ es: 'Seminario de Capacitación', en: 'Training Seminar' }, minLevel:6,
    desc:{ es: 'Una academia ofrece un seminario intensivo para tu staff.', en: 'An academy offers an intensive seminar for your staff.' },
    choices:[
      { text:{ es: 'Mandar a todo el staff', en: 'Send the whole staff' }, hint:{ es: 'Inversión fuerte en tu equipo.', en: 'A big investment in your team.' }, money:-3, xp:2, rep:2 },
      { text:{ es: 'Mandar solo al entrenador', en: 'Send only the trainer' }, hint:{ es: 'Más económico, menor impacto.', en: 'More affordable, smaller impact.' }, money:-1, xp:1, rep:1 },
      { text:{ es: 'No vale la pena', en: 'Not worth it' }, hint:{ es: 'Ahorrás plata, perdés la oportunidad.', en: 'You save cash, you lose the opportunity.' }, },
    ]},
  { id:'equipment_recall', icon:'⚠️', title:{ es: 'Recall de Equipamiento', en: 'Equipment Recall' }, minLevel:8,
    desc:{ es: 'El fabricante detectó un defecto. Ofrecen reemplazo o compensación.', en: 'The manufacturer found a defect. They offer a replacement or compensation.' },
    choices:[
      { text:{ es: 'Pedir reemplazo mejorado', en: 'Ask for an upgraded replacement' }, hint:{ es: 'Equipos nuevos y mejores.', en: 'New and better equipment.' }, rep:2, xp:2 },
      { text:{ es: 'Aceptar compensación económica', en: 'Accept cash compensation' }, hint:{ es: 'Plata en mano, menos impacto.', en: 'Cash in hand, less impact.' }, money:3 },
    ]},
  { id:'social_media_collab', icon:'📸', title:{ es: 'Collab con Instagrammer', en: 'Collab with an Instagrammer' }, minLevel:8,
    desc:{ es: 'Un influencer con 500K seguidores quiere hacer una collab.', en: 'An influencer with 500K followers wants to do a collab.' },
    choices:[
      { text:{ es: 'Collab full (le prestás el gym)', en: 'Full collab (lend them the gym)' }, hint:{ es: 'Mucha exposición. Boom de miembros.', en: 'Lots of exposure. Member boom.' }, money:-2, members:3, rep:3, xp:2 },
      { text:{ es: 'Que pague por usar el gym', en: 'Have them pay to use the gym' }, hint:{ es: 'Plata segura, menor impacto mediático.', en: 'Safe cash, smaller media impact.' }, money:2, rep:1 },
      { text:{ es: 'No me interesa', en: 'Not interested' }, hint:{ es: 'Sin impacto.', en: 'No impact.' }, },
    ]},
  { id:'health_inspection', icon:'🩺', title:{ es: 'Inspección Sanitaria', en: 'Health Inspection' }, minLevel:3,
    desc:{ es: 'Bromatología vino a revisar los vestuarios y la zona de jugos.', en: 'The health department came to inspect the locker rooms and the juice bar.' },
    choices:[
      { text:{ es: 'Limpieza profunda express', en: 'Express deep clean' }, hint:{ es: 'Pasás con nota 10. Los miembros lo notan.', en: 'You pass with flying colors. The members notice.' }, money:-2, rep:2, xp:1 },
      { text:{ es: 'Confiar en tu limpieza habitual', en: 'Trust your usual cleaning' }, hint:{ es: '🎲 Si tenés todo en orden, zafás.', en: '🎲 If everything\'s in order, you\'re fine.' }, gamble:{ p:0.55, win:{ rep:1 }, lose:{ money:-1, rep:-1 } } },
    ]},
  { id:'lucky_day', icon:'🍀', title:{ es: 'Día de Suerte', en: 'Lucky Day' }, minLevel:1,
    desc:{ es: '¡Todo sale bien hoy! Volvió un ex-miembro con amigos y llegaron productos gratis.', en: 'Everything goes right today! A former member came back with friends and free products arrived.' },
    choices:[
      { text:{ es: '¡A disfrutar!', en: 'Enjoy it!' }, hint:{ es: 'Sin trampas, solo buenas noticias.', en: 'No catch, just good news.' }, money:2, members:2, rep:2 },
    ]},
  { id:'neighborhood_event', icon:'🎪', title:{ es: 'Feria del Barrio', en: 'Neighborhood Fair' }, minLevel:2,
    desc:{ es: 'Hay una feria vecinal este fin de semana. Podés poner un stand.', en: 'There\'s a community fair this weekend. You can set up a booth.' },
    choices:[
      { text:{ es: 'Stand con demos gratis', en: 'Booth with free demos' }, hint:{ es: 'Muestra de clases + sorteo. Atrae curiosos.', en: 'Class samples + a raffle. Draws in the curious.' }, money:-2, members:3, rep:2, xp:2 },
      { text:{ es: 'Repartir volantes', en: 'Hand out flyers' }, hint:{ es: 'Bajo costo, bajo impacto.', en: 'Low cost, low impact.' }, money:-1, members:1, rep:1 },
      { text:{ es: 'Pasar de largo', en: 'Skip it' }, hint:{ es: 'Oportunidad perdida.', en: 'Missed opportunity.' }, },
    ]},
  { id:'tax_audit', icon:'🧾', title:{ es: 'Auditoría de AFIP', en: 'Tax Audit' }, minLevel:10,
    desc:{ es: 'AFIP quiere revisar tus números. Mejor tener todo en regla...', en: 'The IRS wants to review your numbers. Better have everything in order...' },
    choices:[
      { text:{ es: 'Contratar contador express', en: 'Hire an express accountant' }, hint:{ es: 'Ordena todo rápido. Tranquilidad total.', en: 'Sorts everything out fast. Total peace of mind.' }, money:-2, rep:1 },
      { text:{ es: 'Presentar los libros como están', en: 'File the books as they are' }, hint:{ es: '🎲 Depende de cómo vengas. Si zafás, bien; si no, multón.', en: '🎲 Depends how things look. If you\'re clean, fine; if not, big fine.' }, gamble:{ p:0.6, win:{ rep:1 }, lose:{ money:-3 } } },
    ]},
  { id:'heat_wave', icon:'🥵', title:{ es: 'Ola de Calor', en: 'Heat Wave' }, minLevel:3,
    desc:{ es: '40 grados y el aire no da abasto. Los miembros se derriten.', en: 'It\'s over 100 degrees and the AC can\'t keep up. The members are melting.' },
    choices:[
      { text:{ es: 'Comprar más aires acondicionados', en: 'Buy more air conditioners' }, hint:{ es: 'Inversión que se nota. Todos lo agradecen.', en: 'An investment that shows. Everyone appreciates it.' }, money:-2, rep:2 },
      { text:{ es: 'Repartir ventiladores y agua', en: 'Hand out fans and water' }, hint:{ es: '🎲 Solución parche: puede alcanzar o no.', en: '🎲 A band-aid fix: it might be enough, or not.' }, gamble:{ p:0.6, win:{ rep:1 }, lose:{ rep:-1, members:-1 } } },
      { text:{ es: 'Que se aguanten', en: 'Let them tough it out' }, hint:{ es: '⚠️ Algunos no vuelven con este calor.', en: '⚠️ Some won\'t come back in this heat.' }, rep:-2, members:-1 },
    ]},
  { id:'star_instructor', icon:'🧑‍🏫', title:{ es: 'Te Roban al Profe', en: 'They Poach Your Coach' }, minLevel:7,
    desc:{ es: 'Un rival quiere llevarse a tu instructor estrella con una mejor oferta.', en: 'A rival wants to lure away your star instructor with a better offer.' },
    choices:[
      { text:{ es: 'Mejorarle el sueldo', en: 'Raise their salary' }, hint:{ es: 'Lo retenés. Tu equipo ve que valorás el talento.', en: 'You keep them. Your team sees you value talent.' }, money:-2, rep:1, xp:1 },
      { text:{ es: 'Contraoferta + bono de fidelidad', en: 'Counteroffer + loyalty bonus' }, hint:{ es: 'Lo blindás y suma alumnos nuevos.', en: 'You lock them in and add new students.' }, money:-3, rep:2, members:1, xp:2 },
      { text:{ es: 'Dejarlo ir', en: 'Let them go' }, hint:{ es: '🎲 Quizás encontrás uno mejor... o perdés a sus alumnos.', en: '🎲 Maybe you find a better one... or lose their students.' }, gamble:{ p:0.45, win:{ xp:1, rep:1 }, lose:{ rep:-2, members:-1 } } },
    ]},
  { id:'gym_dog', icon:'🐶', title:{ es: 'La Mascota del Gym', en: 'The Gym Mascot' }, minLevel:2,
    desc:{ es: 'Apareció un perro callejero que los miembros ya adoran.', en: 'A stray dog showed up and the members already adore it.' },
    choices:[
      { text:{ es: 'Adoptarlo como mascota del gym', en: 'Adopt it as the gym mascot' }, hint:{ es: 'Se vuelve la estrella de las redes.', en: 'It becomes the star of social media.' }, rep:2, members:1, xp:1 },
      { text:{ es: 'Buscarle un hogar', en: 'Find it a home' }, hint:{ es: 'Lo correcto. La gente lo valora.', en: 'The right thing to do. People appreciate it.' }, rep:1 },
      { text:{ es: 'Echarlo', en: 'Kick it out' }, hint:{ es: '⚠️ Mala onda, los miembros se decepcionan.', en: '⚠️ Bad vibes, the members are let down.' }, rep:-1 },
    ]},
  { id:'member_record', icon:'🏅', title:{ es: 'Récord de un Miembro', en: 'A Member\'s Record' }, minLevel:5,
    desc:{ es: 'Un socio rompió un récord de levantamiento y la prensa quiere cubrirlo.', en: 'A member broke a lifting record and the press wants to cover it.' },
    choices:[
      { text:{ es: 'Organizarle una fiesta', en: 'Throw them a party' }, hint:{ es: 'Foto en todos lados. Orgullo del gym.', en: 'Photos everywhere. The gym\'s pride.' }, money:-1, rep:3, members:1, xp:2 },
      { text:{ es: 'Postearlo en redes nomás', en: 'Just post it online' }, hint:{ es: 'Gratis y efectivo.', en: 'Free and effective.' }, rep:1, xp:1 },
    ]},
  { id:'junk_food_truck', icon:'🍔', title:{ es: 'Foodtruck de Comida Chatarra', en: 'Junk Food Truck' }, minLevel:4,
    desc:{ es: 'Se instaló un foodtruck enfrente que tienta a tus socios con hamburguesas.', en: 'A food truck set up across the street, tempting your members with burgers.' },
    choices:[
      { text:{ es: 'Dar una charla de nutrición', en: 'Give a nutrition talk' }, hint:{ es: 'Educás y te posicionás como referente.', en: 'You educate and position yourself as an authority.' }, money:-1, rep:2, xp:1 },
      { text:{ es: 'Hacer un convenio con ellos', en: 'Make a deal with them' }, hint:{ es: '🎲 Negocio raro: puede sumar o quedar mal.', en: '🎲 Odd business: could pay off or backfire.' }, gamble:{ p:0.5, win:{ money:2 }, lose:{ rep:-1 } } },
      { text:{ es: 'Ignorarlo', en: 'Ignore it' }, hint:{ es: '⚠️ Algunos socios aflojan la dieta y el ritmo.', en: '⚠️ Some members let their diet and pace slip.' }, members:-1 },
    ]},
  { id:'buyout_offer', icon:'🤝', title:{ es: 'Oferta de Compra', en: 'Buyout Offer' }, minLevel:12,
    desc:{ es: 'Una cadena grande quiere comprar tu gym y sumarlo a su imperio.', en: 'A big chain wants to buy your gym and add it to their empire.' },
    choices:[
      { text:{ es: 'Rechazar con orgullo', en: 'Refuse with pride' }, hint:{ es: 'Tu marca no se vende. Los socios te aman por eso.', en: 'Your brand isn\'t for sale. The members love you for it.' }, rep:3, xp:2 },
      { text:{ es: 'Negociar un acuerdo de imagen', en: 'Negotiate an image deal' }, hint:{ es: 'Plata fuerte sin perder el control.', en: 'Big money without losing control.' }, money:3, rep:1 },
    ]},
  { id:'posnet_down', icon:'💳', title:{ es: 'Se Cayó el Posnet', en: 'Card Reader Down' }, minLevel:4,
    desc:{ es: 'No podés cobrar con tarjeta y la cola de gente crece.', en: 'You can\'t take card payments and the line is growing.' },
    choices:[
      { text:{ es: 'Llamar al soporte urgente', en: 'Call urgent support' }, hint:{ es: 'Lo resolvés rápido, los socios lo valoran.', en: 'You fix it fast, the members appreciate it.' }, money:-1, rep:1 },
      { text:{ es: 'Cobrar solo en efectivo por hoy', en: 'Cash only for today' }, hint:{ es: '🎲 Algunos zafan, otros se van sin pagar.', en: '🎲 Some pay up, others leave without paying.' }, gamble:{ p:0.6, win:{ rep:1 }, lose:{ money:-1, members:-1 } } },
    ]},
  { id:'charity_event', icon:'❤️', title:{ es: 'Evento Solidario', en: 'Charity Event' }, minLevel:6,
    desc:{ es: 'Te invitan a auspiciar una maratón benéfica del barrio.', en: 'You\'re invited to sponsor a neighborhood charity marathon.' },
    choices:[
      { text:{ es: 'Auspiciar fuerte', en: 'Sponsor big' }, hint:{ es: 'Tu gym queda como héroe local.', en: 'Your gym comes off as a local hero.' }, money:-2, rep:3, xp:2 },
      { text:{ es: 'Donar lo justo', en: 'Donate just enough' }, hint:{ es: 'Colaborás sin exagerar.', en: 'You pitch in without going overboard.' }, money:-1, rep:1 },
      { text:{ es: 'No participar', en: 'Don\'t take part' }, hint:{ es: 'Oportunidad perdida.', en: 'Missed opportunity.' }, },
    ]},
  { id:'influencer_surprise', icon:'🎬', title:{ es: 'Influencer Sorpresa', en: 'Surprise Influencer' }, minLevel:8,
    desc:{ es: 'Un tiktoker entra con la cámara prendida sin avisar. Todo lo que pase queda grabado.', en: 'A TikToker walks in with the camera rolling, no warning. Everything that happens is recorded.' },
    choices:[
      { text:{ es: 'Atenderlo de diez', en: 'Roll out the red carpet' }, hint:{ es: '🎲 Si todo sale bien, viral positivo enorme.', en: '🎲 If it goes well, a huge positive viral moment.' }, gamble:{ p:0.7, win:{ rep:3, members:2, xp:2 }, lose:{ rep:-1 } } },
      { text:{ es: 'Pedirle amablemente que se vaya', en: 'Politely ask them to leave' }, hint:{ es: '⚠️ Lo postea igual, medio picado.', en: '⚠️ They post it anyway, a bit annoyed.' }, rep:-1 },
    ]},
  { id:'pipe_burst', icon:'🚿', title:{ es: 'Caño Roto', en: 'Burst Pipe' }, minLevel:5,
    desc:{ es: 'Se rompió un caño y se inundó el vestuario.', en: 'A pipe burst and flooded the locker room.' },
    choices:[
      { text:{ es: 'Plomero de urgencia', en: 'Emergency plumber' }, hint:{ es: 'Caro pero lo resolvés ya.', en: 'Expensive but you fix it right away.' }, money:-2, rep:1 },
      { text:{ es: 'Baldear y seguir abierto', en: 'Mop up and stay open' }, hint:{ es: '🎲 Puede aguantar... o ser un desastre.', en: '🎲 It might hold... or be a disaster.' }, gamble:{ p:0.55, win:{ rep:1 }, lose:{ rep:-2, members:-1 } } },
    ]},
  { id:'outdoor_class', icon:'🌳', title:{ es: 'Clase al Aire Libre', en: 'Outdoor Class' }, minLevel:4,
    desc:{ es: 'Proponen una mega clase abierta en la plaza para promocionar el gym.', en: 'There\'s a proposal for a big open class in the park to promote the gym.' },
    choices:[
      { text:{ es: 'Organizarla a lo grande', en: 'Go all out' }, hint:{ es: 'Demostración pública. Llueven inscripciones.', en: 'A public demonstration. Sign-ups pour in.' }, money:-1, members:2, rep:2, xp:2 },
      { text:{ es: 'Pasar esta vez', en: 'Skip it this time' }, hint:{ es: 'Sin riesgo, sin recompensa.', en: 'No risk, no reward.' }, },
    ]},
  { id:'proposal_at_gym', icon:'💍', title:{ es: 'Propuesta de Casamiento', en: 'Marriage Proposal' }, minLevel:3,
    desc:{ es: 'Un socio quiere proponerle casamiento a su pareja en plena sala de musculación.', en: 'A member wants to propose to their partner right in the weight room.' },
    choices:[
      { text:{ es: 'Ayudarlo a armar la sorpresa', en: 'Help set up the surprise' }, hint:{ es: 'Momentazo que recorre las redes.', en: 'A big moment that spreads across social media.' }, rep:2, members:1, xp:1 },
      { text:{ es: 'Cobrarle un alquiler simbólico', en: 'Charge a symbolic rental fee' }, hint:{ es: 'Ganás algo y queda lindo igual.', en: 'You earn a bit and it turns out nice anyway.' }, money:1, rep:1 },
    ]},
];

const DAILY_MISSIONS_POOL = [
  { id: 'earn_money', type: 'money_earned', name: { es: 'Generador de Cash', en: 'Cash Generator' }, icon: '💰', desc: { es: 'Ganá ${target} en ingresos', en: 'Earn ${target} in income' }, targets: [500, 1000, 2500, 5000, 10000], rewards: { money: 200, xp: 30 } },
  { id: 'buy_equipment', type: 'equipment_bought', name: { es: 'Equipador', en: 'Equipper' }, icon: '🛒', desc: { es: 'Comprá o mejorá ${target} equipos', en: 'Buy or upgrade ${target} pieces of equipment' }, targets: [1, 2, 3, 5], rewards: { money: 300, xp: 40 } },
  { id: 'win_comp', type: 'competitions_won', name: { es: 'Campeón del Día', en: 'Champion of the Day' }, icon: '🏆', desc: { es: 'Ganá ${target} competencia(s)', en: 'Win ${target} competition(s)' }, targets: [1, 2, 3], rewards: { money: 500, xp: 60 } },
  { id: 'reach_rep', type: 'reputation_gained', name: { es: 'Fama', en: 'Fame' }, icon: '⭐', desc: { es: 'Ganá ${target} de reputación', en: 'Earn ${target} reputation' }, targets: [10, 25, 50, 100], rewards: { money: 250, xp: 35 } },
  { id: 'run_class', type: 'classes_run', name: { es: 'Profesor del Día', en: 'Instructor of the Day' }, icon: '🧘', desc: { es: 'Dictá ${target} clase(s)', en: 'Run ${target} class(es)' }, targets: [1, 2, 3], rewards: { money: 400, xp: 50 } },
  { id: 'launch_campaign', type: 'campaigns_launched', name: { es: 'Marketinero', en: 'Marketer' }, icon: '📢', desc: { es: 'Lanzá ${target} campaña(s) de marketing', en: 'Launch ${target} marketing campaign(s)' }, targets: [1, 2], rewards: { money: 350, xp: 45 } },
  { id: 'earn_xp', type: 'xp_earned', name: 'Grinder', icon: '✨', desc: { es: 'Ganá ${target} XP', en: 'Earn ${target} XP' }, targets: [50, 100, 200, 500], rewards: { money: 300, xp: 40 } },
  { id: 'handle_event', type: 'events_handled', name: 'Crisis Manager', icon: '⚡', desc: { es: 'Resolvé ${target} evento(s) random', en: 'Resolve ${target} random event(s)' }, targets: [1, 2], rewards: { money: 400, xp: 50 } },
];

const DAILY_BONUS_REWARDS = [
  { day: 1, money: 500, xp: 50, label: '$500' },
  { day: 2, money: 800, xp: 75, label: '$800' },
  { day: 3, money: 1200, xp: 100, label: '$1.2K' },
  { day: 4, money: 1800, xp: 130, label: '$1.8K' },
  { day: 5, money: 2500, xp: 170, label: '$2.5K' },
  { day: 6, money: 3500, xp: 220, label: '$3.5K' },
  { day: 7, money: 5000, xp: 300, label: '$5K + 🎁' },
];

// ===== SKILL TREE =====
const SKILL_TREE = {
  equipment: {
    name: { es: 'Equipamiento', en: 'Equipment' },
    icon: '🔧',
    color: 'var(--accent)',
    skills: [
      { id: 'eq_durability', name: { es: 'Durabilidad', en: 'Durability' }, icon: '🛡️', desc: { es: '-15% costo de mejora de equipos.', en: '-15% equipment upgrade cost.' }, cost: 15000, reqLevel: 3, effect: { equipCostMult: 0.85 } },
      { id: 'eq_efficiency', name: { es: 'Eficiencia', en: 'Efficiency' }, icon: '⚡', desc: { es: '+25% ingresos de todo el equipamiento.', en: '+25% income from all equipment.' }, cost: 125000, reqLevel: 7, requires: 'eq_durability', effect: { equipIncomeMult: 1.25 } },
      { id: 'eq_premium', name: { es: 'Línea Premium', en: 'Premium Line' }, icon: '💎', desc: { es: '+50% capacidad de equipamiento.', en: '+50% equipment capacity.' }, cost: 750000, reqLevel: 12, requires: 'eq_efficiency', effect: { equipCapacityMult: 1.5 } },
      { id: 'eq_mastery', name: { es: 'Maestría Total', en: 'Total Mastery' }, icon: '👑', desc: { es: '+100% ingresos de equipo y -25% costos.', en: '+100% equipment income and -25% costs.' }, cost: 5000000, reqLevel: 17, requires: 'eq_premium', effect: { equipIncomeMult: 2.0, equipCostMult: 0.75 } },
      { id: 'eq_reinforced', name: { es: 'Blindaje Industrial', en: 'Industrial Reinforcement' }, icon: '🔰', desc: { es: '-50% rotura de equipos y +50% ingresos de equipamiento.', en: '-50% equipment breakdowns and +50% equipment income.' }, cost: 40000000, reqLevel: 22, requires: 'eq_mastery', effect: { breakdownChanceMult: 0.5, equipIncomeMult: 1.5 } },
    ]
  },
  marketing: {
    name: 'Marketing',
    icon: '📢',
    color: 'var(--cyan)',
    skills: [
      { id: 'mk_reach', name: { es: 'Mayor Alcance', en: 'Greater Reach' }, icon: '📡', desc: { es: '+30% miembros de campañas.', en: '+30% members from campaigns.' }, cost: 25000, reqLevel: 4, effect: { campaignMembersMult: 1.3 } },
      { id: 'mk_viral', name: { es: 'Viralización', en: 'Going Viral' }, icon: '🔥', desc: { es: 'Campañas duran 50% más.', en: 'Campaigns last 50% longer.' }, cost: 150000, reqLevel: 8, requires: 'mk_reach', effect: { campaignDurationMult: 1.5 } },
      { id: 'mk_brand', name: { es: 'Marca Fuerte', en: 'Strong Brand' }, icon: '🏷️', desc: { es: '+50% reputación y +30% miembros de campañas.', en: '+50% reputation and +30% members from campaigns.' }, cost: 1000000, reqLevel: 13, requires: 'mk_viral', effect: { campaignRepMult: 1.5, campaignMembersMult: 1.3 } },
      { id: 'mk_empire', name: { es: 'Imperio Mediático', en: 'Media Empire' }, icon: '📺', desc: { es: '-40% costo de campañas, +100% miembros.', en: '-40% campaign cost, +100% members.' }, cost: 7500000, reqLevel: 18, requires: 'mk_brand', effect: { campaignCostMult: 0.6, campaignMembersMult: 2.0 } },
      { id: 'mk_monopoly', name: { es: 'Monopolio', en: 'Monopoly' }, icon: '🦈', desc: { es: 'Rivales roban 50% menos miembros.', en: 'Rivals steal 50% fewer members.' }, cost: 50000000, reqLevel: 23, requires: 'mk_empire', effect: { rivalStealMult: 0.5 } },
    ]
  },
  staff: {
    name: { es: 'Personal', en: 'Staff' },
    icon: '👥',
    color: 'var(--purple)',
    skills: [
      { id: 'st_training', name: { es: 'Capacitación', en: 'Training' }, icon: '📚', desc: { es: '+30% efecto de todo el staff.', en: '+30% effect from all staff.' }, cost: 20000, reqLevel: 4, effect: { staffEffectMult: 1.3 } },
      { id: 'st_motivation', name: { es: 'Motivación', en: 'Motivation' }, icon: '💪', desc: { es: 'Staff genera +50% reputación y rinde +15%.', en: 'Staff generate +50% reputation and perform +15%.' }, cost: 200000, reqLevel: 9, requires: 'st_training', effect: { staffRepMult: 1.5, staffEffectMult: 1.15 } },
      { id: 'st_synergy', name: { es: 'Sinergia', en: 'Synergy' }, icon: '🤝', desc: { es: 'Cada staff contratado da +5% ingreso extra.', en: 'Each hired staff gives +5% extra income.' }, cost: 1250000, reqLevel: 14, requires: 'st_motivation', effect: { staffSynergyBonus: 0.05 } },
      { id: 'st_legends', name: { es: 'Staff Legendario', en: 'Legendary Staff' }, icon: '🌟', desc: { es: '-30% costo staff, 2x auto-miembros.', en: '-30% staff cost, 2x auto-members.' }, cost: 10000000, reqLevel: 19, requires: 'st_synergy', effect: { staffCostMult: 0.7, autoMembersMult: 2.0 } },
      { id: 'st_resilience', name: { es: 'Resiliencia', en: 'Resilience' }, icon: '💊', desc: { es: '-50% enfermedad, training 30% más rápido.', en: '-50% illness, training 30% faster.' }, cost: 60000000, reqLevel: 24, requires: 'st_legends', effect: { sickChanceMult: 0.5, trainingSpeedMult: 0.7 } },
    ]
  },
  members: {
    name: { es: 'Miembros', en: 'Members' },
    icon: '🏃',
    color: 'var(--green)',
    skills: [
      { id: 'mb_welcome', name: { es: 'Bienvenida', en: 'Welcome' }, icon: '🤗', desc: { es: '+20% miembros atraídos por equipo.', en: '+20% members attracted by equipment.' }, cost: 12500, reqLevel: 3, effect: { memberAttractionMult: 1.2 } },
      { id: 'mb_retention', name: { es: 'Retención', en: 'Retention' }, icon: '🔒', desc: { es: '+40% capacidad máxima.', en: '+40% maximum capacity.' }, cost: 175000, reqLevel: 8, requires: 'mb_welcome', effect: { capacityMult: 1.4 } },
      { id: 'mb_premium_tier', name: { es: 'Membresía Premium', en: 'Premium Membership' }, icon: '💳', desc: { es: 'Cada miembro genera +100% ingreso.', en: 'Each member generates +100% income.' }, cost: 900000, reqLevel: 13, requires: 'mb_retention', effect: { memberIncomeMult: 2.0 } },
      { id: 'mb_loyalty', name: { es: 'Lealtad Total', en: 'Total Loyalty' }, icon: '❤️', desc: { es: '+200% rep/miembro, +50% capacidad y +50% ingreso por miembros.', en: '+200% rep/member, +50% capacity and +50% income per member.' }, cost: 6000000, reqLevel: 18, requires: 'mb_premium_tier', effect: { memberRepMult: 3.0, capacityMult: 1.5, memberIncomeMult: 1.5 } },
      { id: 'mb_community', name: { es: 'Comunidad', en: 'Community' }, icon: '🏘️', desc: { es: 'Clases 2x ingresos, VIPs +50%, +25% ingreso por miembros.', en: 'Classes 2x income, VIPs +50%, +25% income per member.' }, cost: 15000000, reqLevel: 23, requires: 'mb_loyalty', effect: { classIncomeMult: 2.0, vipRewardMult: 1.5, memberIncomeMult: 1.25 } },
    ]
  },
  infrastructure: {
    name: { es: 'Infraestructura', en: 'Infrastructure' },
    icon: '🏗️',
    color: '#f59e0b',
    skills: [
      { id: 'inf_planning', name: { es: 'Planificación', en: 'Planning' }, icon: '📐', desc: { es: 'Construcción de zonas 25% más rápida.', en: 'Zone construction 25% faster.' }, cost: 30000, reqLevel: 5, effect: { zoneBuildSpeedMult: 0.75 } },
      { id: 'inf_contractors', name: { es: 'Contratistas', en: 'Contractors' }, icon: '👷', desc: { es: 'Mejoras de equipo 30% más rápidas.', en: 'Equipment upgrades 30% faster.' }, cost: 250000, reqLevel: 10, requires: 'inf_planning', effect: { equipUpgradeSpeedMult: 0.7 } },
      { id: 'inf_logistics', name: { es: 'Logística', en: 'Logistics' }, icon: '📦', desc: { es: '+1 mejora de equipo simultánea.', en: '+1 simultaneous equipment upgrade.' }, cost: 1750000, reqLevel: 15, requires: 'inf_contractors', effect: { extraConcurrentUpgrades: 1 } },
      { id: 'inf_engineering', name: { es: 'Ingeniería', en: 'Engineering' }, icon: '⚙️', desc: { es: 'Construcciones 50% más rápidas, -20% costo zonas.', en: 'Construction 50% faster, -20% zone cost.' }, cost: 15000000, reqLevel: 20, requires: 'inf_logistics', effect: { zoneBuildSpeedMult: 0.5, zoneCostMult: 0.8 } },
      { id: 'inf_megaproject', name: { es: 'Megaproyectos', en: 'Megaprojects' }, icon: '🏛️', desc: { es: 'Reparaciones y upgrades 40-50% más rápidos, +1 obra simultánea.', en: 'Repairs and upgrades 40-50% faster, +1 simultaneous build.' }, cost: 75000000, reqLevel: 25, requires: 'inf_engineering', effect: { repairSpeedMult: 0.5, equipUpgradeSpeedMult: 0.6, extraConcurrentUpgrades: 1 } },
    ]
  },
  competitions: {
    name: { es: 'Competencias', en: 'Competitions' },
    icon: '🏆',
    color: '#ef4444',
    skills: [
      { id: 'comp_prep', name: { es: 'Preparación', en: 'Preparation' }, icon: '🎯', desc: { es: '+15% chance de ganar competencias.', en: '+15% chance to win competitions.' }, cost: 25000, reqLevel: 5, effect: { compWinChanceBonus: 0.15 } },
      { id: 'comp_strategy', name: { es: 'Estrategia', en: 'Strategy' }, icon: '🧠', desc: { es: '-25% cooldown de competencias.', en: '-25% competition cooldown.' }, cost: 225000, reqLevel: 10, requires: 'comp_prep', effect: { compCooldownMult: 0.75 } },
      { id: 'comp_prize', name: { es: 'Premios Mayores', en: 'Bigger Prizes' }, icon: '💰', desc: { es: '+50% premios de competencias.', en: '+50% competition prizes.' }, cost: 1500000, reqLevel: 15, requires: 'comp_strategy', effect: { compRewardMult: 1.5 } },
      { id: 'comp_reputation', name: { es: 'Prestigio', en: 'Prestige' }, icon: '🎖️', desc: { es: '+100% rep y +50% premios de competencias.', en: '+100% rep and +50% competition prizes.' }, cost: 12500000, reqLevel: 20, requires: 'comp_prize', effect: { compRepMult: 2.0, compRewardMult: 1.5 } },
      { id: 'comp_dynasty', name: { es: 'Dinastía', en: 'Dynasty' }, icon: '🏰', desc: { es: '-40% cooldown extra, competencias dan XP doble.', en: '-40% extra cooldown, competitions give double XP.' }, cost: 60000000, reqLevel: 25, requires: 'comp_reputation', effect: { compCooldownMult: 0.6, compXpMult: 2.0 } },
    ]
  }
};

// ===== GYM ZONES / EXPANSION =====
const GYM_ZONES = [
  { id: 'ground_floor', name: { es: 'Planta Baja', en: 'Ground Floor' }, icon: '🏠', desc: { es: 'El corazón del gym. Tu base de operaciones.', en: 'The heart of the gym. Your base of operations.' }, cost: 0, capacityBonus: 10, incomeBonus: 0, reqLevel: 1, unlocked: true, buildTime: 0 },
  { id: 'first_floor', name: { es: 'Primer Piso', en: 'First Floor' }, icon: '🏢', desc: { es: 'Más espacio, más máquinas, más miembros.', en: 'More space, more machines, more members.' }, cost: 50000, capacityBonus: 30, incomeBonus: 10, reqLevel: 6, buildTime: 180 },
  { id: 'basement', name: { es: 'Sótano', en: 'Basement' }, icon: '🔨', desc: { es: 'Zona hardcore. Pesas pesadas, chalk, gritos.', en: 'Hardcore zone. Heavy weights, chalk, grunts.' }, cost: 300000, capacityBonus: 25, incomeBonus: 20, reqLevel: 10, buildTime: 600 },
  { id: 'rooftop', name: { es: 'Terraza', en: 'Rooftop' }, icon: '☀️', desc: { es: 'Entrenamiento al aire libre con vista.', en: 'Outdoor training with a view.' }, cost: 1000000, capacityBonus: 20, incomeBonus: 30, reqLevel: 13, buildTime: 1800 },
  { id: 'annex', name: { es: 'Edificio Anexo', en: 'Annex Building' }, icon: '🏗️', desc: { es: 'Un edificio completo al lado. Duplicás tu gym.', en: 'A whole building next door. Doubles your gym.' }, cost: 5000000, capacityBonus: 60, incomeBonus: 50, reqLevel: 16, buildTime: 3600 },
  { id: 'arena', name: { es: 'Arena de Competición', en: 'Competition Arena' }, icon: '🏟️', desc: { es: 'Arena propia para competencias y eventos. +rep masivo.', en: 'Your own arena for competitions and events. Massive +rep.' }, cost: 15000000, capacityBonus: 40, incomeBonus: 80, reqLevel: 19, buildTime: 7200 },
];

// ===== NEIGHBORHOODS (City Map) =====
const NEIGHBORHOODS = [
  { id: 'palermo',    name: { es: 'Palermo', en: 'Venice Beach' },  icon: '🌳', desc: { es: 'Zona trendy con alta demanda fitness', en: 'Trendy beachfront with huge fitness demand' },          unlockCost: 0,       reqLevel: 1,  rentMult: 1.0, memberMult: 1.0, vipChanceMult: 1.0, maxMembersCap: 2500 },
  { id: 'la_boca',    name: { es: 'La Boca', en: 'East LA' },       icon: '⚽', desc: { es: 'Zona popular, todo cuesta menos pero gana menos', en: 'Working-class area: everything costs less but earns less' }, unlockCost: 500000,  reqLevel: 3,  rentMult: 0.6, memberMult: 1.3, vipChanceMult: 0.5, maxMembersCap: 700 },
  { id: 'caballito',  name: { es: 'Caballito', en: 'Koreatown' },     icon: '🏙️', desc: { es: 'Centro geográfico, alquiler accesible', en: 'Dense central district, affordable rent' },          unlockCost: 800000,  reqLevel: 5,  rentMult: 0.8, memberMult: 1.1, vipChanceMult: 0.8, maxMembersCap: 550 },
  { id: 'belgrano',   name: { es: 'Belgrano', en: 'Pasadena' },      icon: '🏘️', desc: { es: 'Zona familiar, crecimiento estable', en: 'Family suburb, steady growth' },             unlockCost: 1500000, reqLevel: 8,  rentMult: 1.3, memberMult: 1.2, vipChanceMult: 1.0, maxMembersCap: 600 },
  { id: 'recoleta',   name: { es: 'Recoleta', en: 'Beverly Hills' }, icon: '🏛️', desc: { es: 'Barrio premium, miembros VIP frecuentes', en: 'Premium area, frequent VIP members' },        unlockCost: 3000000, reqLevel: 12, rentMult: 1.8, memberMult: 0.8, vipChanceMult: 2.0, maxMembersCap: 400 },
  { id: 'san_telmo',  name: { es: 'San Telmo', en: 'Silver Lake' },   icon: '🎭', desc: { es: 'Barrio bohemio, reputación se gana rápido', en: 'Bohemian district, reputation builds fast' },     unlockCost: 5000000, reqLevel: 15, rentMult: 1.5, memberMult: 0.9, vipChanceMult: 1.5, maxMembersCap: 450 },
];

// ===== VIP MEMBERS =====
const VIP_MEMBERS = [
  { id: 'bodybuilder', name: { es: 'Fisicoculturista Pro', en: 'Pro Bodybuilder' }, icon: '💪', request: { es: 'Necesito Squat Rack y Prensa de Piernas', en: 'I need a Squat Rack and a Leg Press' }, requires: ['squat_rack', 'leg_press'], reward: { money: 1500, rep: 30, xp: 80 }, stayDuration: 600 },
  { id: 'yoga_guru', name: { es: 'Gurú del Yoga', en: 'Yoga Guru' }, icon: '🧘', request: { es: 'Quiero un espacio tranquilo para dar clases', en: 'I want a quiet space to teach classes' }, requires: ['yoga_class'], reward: { money: 1000, rep: 40, xp: 60 }, stayDuration: 500 },
  { id: 'boxer', name: { es: 'Boxeador Amateur', en: 'Amateur Boxer' }, icon: '🥊', request: { es: 'Necesito Ring de Boxeo para entrenar', en: 'I need a Boxing Ring to train' }, requires: ['boxing'], reward: { money: 2500, rep: 50, xp: 100 }, stayDuration: 700 },
  { id: 'swimmer', name: { es: 'Nadadora Olímpica', en: 'Olympic Swimmer' }, icon: '🏊‍♀️', request: { es: 'Solo entreno en gyms con pileta', en: 'I only train at gyms with a pool' }, requires: ['pool'], reward: { money: 4000, rep: 80, xp: 150 }, stayDuration: 800 },
  { id: 'crossfitter', name: { es: 'Crossfitter Fanático', en: 'Hardcore Crossfitter' }, icon: '🤸', request: { es: 'Dame WODs o dame muerte', en: 'Give me WODs or give me death' }, requires: ['crossfit'], reward: { money: 3000, rep: 60, xp: 120 }, stayDuration: 600 },
  { id: 'ceo', name: { es: 'CEO Fitness', en: 'Fitness CEO' }, icon: '👔', request: { es: 'Quiero Spa y Sauna. Necesito relajarme.', en: 'I want a Spa and Sauna. I need to relax.' }, requires: ['spa', 'sauna'], reward: { money: 7500, rep: 100, xp: 200 }, stayDuration: 900 },
  { id: 'influencer_vip', name: { es: 'Influencer (1M seguidores)', en: 'Influencer (1M followers)' }, icon: '📱', request: { es: 'Tu gym tiene que ser Instagrameable', en: 'Your gym has to be Instagrammable' }, requires: ['first_floor'], reward: { money: 5000, rep: 150, xp: 180 }, stayDuration: 700 },
  { id: 'retired_athlete', name: { es: 'Atleta Retirado', en: 'Retired Athlete' }, icon: '🏅', request: { es: 'Necesito un gym completo y staff de calidad', en: 'I need a complete gym and quality staff' }, requires: ['trainer', 'physio'], reward: { money: 6000, rep: 120, xp: 250 }, stayDuration: 1000 },
  { id: 'family', name: { es: 'Familia Fitness', en: 'Fitness Family' }, icon: '👨‍👩‍👧‍👦', request: { es: 'Queremos pileta y clases para todos', en: 'We want a pool and classes for everyone' }, requires: ['pool', 'spinning_class'], reward: { money: 3500, rep: 70, xp: 130 }, stayDuration: 800 },
  { id: 'strongman', name: 'Strongman', icon: '🦍', request: { es: 'Solo entreno en sótanos con pesas reales', en: 'I only train in basements with real weights' }, requires: ['basement'], reward: { money: 10000, rep: 200, xp: 300 }, stayDuration: 1200 },
  { id: 'politician', name: { es: 'Político Local', en: 'Local Politician' }, icon: '🏛️', request: { es: 'Necesito privacidad. ¿Tienen Spa?', en: 'I need privacy. Do you have a Spa?' }, requires: ['spa'], reward: { money: 12500, rep: 250, xp: 350 }, stayDuration: 800 },
  { id: 'doctor', name: { es: 'Médico Deportivo', en: 'Sports Doctor' }, icon: '🩺', request: { es: 'Me interesa un gym con Kinesiólogo y Sauna', en: 'I\'m interested in a gym with a Physical Therapist and Sauna' }, requires: ['physio', 'sauna'], reward: { money: 9000, rep: 180, xp: 280 }, stayDuration: 900 },
  { id: 'model', name: { es: 'Modelo Internacional', en: 'International Model' }, icon: '👗', request: { es: 'Pilates y Yoga son mi vida. ¿Tienen?', en: 'Pilates and Yoga are my life. Got them?' }, requires: ['pilates_class', 'yoga_class'], reward: { money: 6000, rep: 300, xp: 200 }, stayDuration: 700 },
  { id: 'footballer', name: { es: 'Futbolista Profesional', en: 'Pro Football Player' }, icon: '⚽', request: { es: 'Necesito CrossFit y Ring para complementar', en: 'I need CrossFit and a Ring to cross-train' }, requires: ['crossfit', 'boxing'], reward: { money: 15000, rep: 350, xp: 400 }, stayDuration: 1000 },
  { id: 'grandma', name: { es: 'Abuela Fitness', en: 'Fitness Grandma' }, icon: '👵', request: { es: 'A mis 75 quiero empezar. ¿Tienen Cinta y clases de Zumba?', en: 'At 75 I want to start. Got a Treadmill and Zumba classes?' }, requires: ['treadmill', 'zumba_class'], reward: { money: 2500, rep: 500, xp: 150 }, stayDuration: 600 },
  { id: 'esports', name: { es: 'Gamer Pro', en: 'Pro Gamer' }, icon: '🎮', request: { es: 'Necesito desengancharme de la silla. HIIT y Spinning.', en: 'I need to get off the chair. HIIT and Spinning.' }, requires: ['hiit_class', 'spinning_class'], reward: { money: 4000, rep: 100, xp: 250 }, stayDuration: 500 },
];

const TUTORIAL_STEPS = [
  // Intro - observe
  { target: '.gym-scene-container', title: { es: '¡Bienvenido a tu Gimnasio!', en: 'Welcome to Your Gym!' }, text: { es: 'Este es tu gym. Acá ves el nombre, la categoría y el equipamiento instalado. Ahora está vacío... ¡vamos a cambiarlo!', en: 'This is your gym. Here you see its name, tier and installed equipment. Right now it\'s empty... let\'s change that!' }, tab: 'gym' },
  { target: '.stats-grid', title: { es: 'Tus Estadísticas', en: 'Your Stats' }, text: { es: 'Estos números son clave: ingresos por segundo (tu ganancia), miembros activos, capacidad máxima y reputación. El objetivo es hacer crecer todo.', en: 'These numbers are key: income per second (your earnings), active members, maximum capacity and reputation. The goal is to grow everything.' } },
  { target: '.stats-bar', title: { es: 'Barra de Recursos', en: 'Resource Bar' }, text: { es: 'Arriba siempre ves tu plata 💰, miembros 👥, reputación ⭐, ingresos 💵 y nivel.', en: 'Up top you always see your cash 💰, members 👥, reputation ⭐, income 💵 and level.' } },

  // Action: go to equipment
  { target: '[data-tab="equipment"]', title: { es: '¡Comprá tu Primera Máquina!', en: 'Buy Your First Machine!' }, text: { es: 'Lo primero que necesitás son máquinas. Hacé clic en la pestaña Máquinas.', en: 'The first thing you need is equipment. Click the Equipment tab.' }, action: true },
  // Action: buy dumbbells
  { target: '.equipment-grid', title: { es: 'Comprá Mancuernas', en: 'Buy Dumbbells' }, text: { es: 'Hacé clic en COMPRAR en las Mancuernas. Son baratas y te generan ingresos desde el primer segundo.', en: 'Click BUY on the Dumbbells. They\'re cheap and generate income from the very first second.' }, tab: 'equipment', action: true, actionCheck: function() { return game.equipment.dumbbells && game.equipment.dumbbells.level >= 1; } },

  // Explain income
  { target: '#incomeBig', title: { es: '¡Listo para Generar Plata!', en: 'Ready to Make Money!' }, text: { es: '¡Genial! Cuando termine el tutorial, tu gym va a generar ingresos automáticos cada segundo. Cuanto más equipamiento y miembros, más ganás.', en: 'Great! Once the tutorial ends, your gym will generate automatic income every second. The more equipment and members, the more you earn.' }, tab: 'gym' },

  // Action: go to staff
  { target: '[data-tab="staff"]', title: { es: 'Contratá Personal', en: 'Hire Staff' }, text: { es: 'Tu gym necesita empleados. Hacé clic en la pestaña Staff.', en: 'Your gym needs employees. Click the Staff tab.' }, action: true },
  { target: '#tab-staff', title: { es: 'Tu Equipo de Trabajo', en: 'Your Work Team' }, text: { es: 'Un Entrenador sube tus ingresos 50%, una Recepcionista atrae miembros sola. Cada empleado tiene un efecto único. Contraté cuando juntes plata.', en: 'A Trainer raises your income 50%, a Receptionist attracts members on her own. Each employee has a unique effect. Hire them once you save up some cash.' }, tab: 'staff' },

  // Action: go to marketing
  { target: '[data-tab="marketing"]', title: { es: 'Hacé Publicidad', en: 'Advertise' }, text: { es: 'Las campañas atraen miembros rápido. Hacé clic en Marketing.', en: 'Campaigns attract members fast. Click Marketing.' }, action: true },
  { target: '#tab-marketing', title: { es: 'Campañas de Marketing', en: 'Marketing Campaigns' }, text: { es: 'Las campañas atraen miembros y suben tu reputación. Empezá con Flyers cuando puedas.', en: 'Campaigns attract members and raise your reputation. Start with Flyers when you can.' }, tab: 'marketing' },

  // Action: go to missions
  { target: '[data-tab="missions"]', title: { es: 'Misiones Diarias', en: 'Daily Missions' }, text: { es: 'Tenés objetivos diarios con recompensas. Hacé clic en Misiones.', en: 'You have daily objectives with rewards. Click Missions.' }, action: true },
  { target: '#tab-missions', title: { es: 'Tus Misiones', en: 'Your Missions' }, text: { es: 'Cada día tenés 3 misiones. Completar las 3 te da un bonus extra. ¡Revisalas todos los días!', en: 'Each day you get 3 missions. Completing all 3 gives an extra bonus. Check them every day!' }, tab: 'missions' },

  // Daily bonus
  { target: '.daily-bonus-banner', title: { es: 'Bonus Diario', en: 'Daily Bonus' }, text: { es: '¡Importante! Entrá todos los días para reclamar tu bonus. 7 días seguidos = mega premio.', en: 'Important! Log in every day to claim your bonus. 7 days in a row = mega prize.' }, tab: 'gym' },

  // Action: go to competitions
  { target: '[data-tab="champion"]', title: { es: 'Competencias', en: 'Competitions' }, text: { es: 'Competí por premios y reputación. Hacé clic en Competencias.', en: 'Compete for prizes and reputation. Click Competitions.' }, action: true },
  { target: '#tab-champion', title: { es: 'Torneos y Campeón', en: 'Tournaments and Champion' }, text: { es: 'Empezá por el Torneo de Barrio (80% de ganar). Más adelante, reclutá un campeón para ganar el doble.', en: 'Start with the Local Tournament (80% to win). Later on, recruit a champion to earn double.' }, tab: 'champion' },

  // Final tips
  { target: '.gym-scene-container', title: { es: '¡A Jugar!', en: 'Let\'s Play!' }, text: { es: 'El juego sigue funcionando aunque cierres el navegador (hasta 8 horas). Entrá todos los días, hacé misiones, dictá clases y competí. ¡Construí tu Iron Empire!', en: 'The game keeps running even if you close the browser (up to 8 hours). Log in every day, do missions, run classes and compete. Build your Iron Empire!' }, tab: 'gym' },
];

// ===== OPERATING COSTS =====
const OPERATING_COSTS = {
  baseRent: 8000,              // legacy — rent is now a continuous ramp (see getOperatingCostsPerDay), no flat base
  rentPerLevel: 2000,          // rent added per player level above 5 (continuous, no cliff at L6)
  rentPerExtraZone: 12000,     // additional rent per zone beyond ground floor
  rentZoneMultPerLevel: 800,   // extra zone rent scales: zone_rent + (playerLevel * this)
  utilitiesPerEquipLevel: 60,  // utilities cost per total equipment level per game day
  overheadRate: 0.18,          // "services and taxes": % of gross income/s — keeps expenses relevant at every scale (reducible with the Manager)
  propertyPrice: 8000000,      // one-time purchase to eliminate rent
  propertyReqLevel: 18,
};

// ===== SUPPLEMENTS =====
const SUPPLEMENTS = [
  { id: 'protein', name: { es: 'Proteína en Polvo', en: 'Protein Powder' }, icon: '🥤', desc: { es: 'El clásico batido post-entreno. Boost de ingresos general.', en: 'The classic post-workout shake. A general income boost.' }, cost: 300, duration: 180, effects: { incomeMult: 1.2 }, reqLevel: 2, combo: 'creatine' },
  { id: 'creatine', name: { es: 'Creatina', en: 'Creatine' }, icon: '💊', desc: { es: 'Más fuerza y resistencia. Más capacidad y un envión de ingresos.', en: 'More strength and endurance. More capacity and an income kick.' }, cost: 600, duration: 180, effects: { capacityBonus: 10, incomeMult: 1.08 }, reqLevel: 4, combo: 'protein' },
  { id: 'preworkout', name: 'Pre-Workout', icon: '⚡', desc: { es: 'Energía explosiva antes de entrenar. Las clases rinden mucho más.', en: 'Explosive energy before training. Classes perform much better.' }, cost: 1000, duration: 240, effects: { classIncomeMult: 1.3 }, reqLevel: 6 },
  { id: 'bcaa', name: 'BCAA', icon: '🧪', desc: { es: 'Aminoácidos que aceleran la recuperación. Más ingresos y algo de reputación.', en: 'Amino acids that speed up recovery. More income and some reputation.' }, cost: 2000, duration: 240, effects: { incomeMult: 1.15, repPerMin: 5 }, reqLevel: 8 },
  { id: 'omega3', name: 'Omega 3', icon: '🐟', desc: { es: 'Ácidos grasos esenciales. Reduce inflamación y mejora el ambiente general.', en: 'Essential fatty acids. Reduces inflammation and improves the overall vibe.' }, cost: 3000, duration: 270, effects: { incomeMult: 1.15, repPerMin: 6 }, reqLevel: 9 },
  { id: 'fatburner', name: { es: 'Quemador de Grasa', en: 'Fat Burner' }, icon: '🔥', desc: { es: 'Termogénico potente. Marketing más fuerte y un plus de ingresos.', en: 'A potent thermogenic. Stronger marketing and an income bonus.' }, cost: 4000, duration: 300, effects: { marketingMult: 1.3, incomeMult: 1.1 }, reqLevel: 10 },
  { id: 'vitamina_d', name: { es: 'Vitamina D3', en: 'Vitamin D3' }, icon: '☀️', desc: { es: 'La vitamina del sol. Los equipos rinden mejor y el gym tiene más espacio.', en: 'The sunshine vitamin. Equipment performs better and the gym has more room.' }, cost: 6000, duration: 300, effects: { equipIncomeMult: 1.25, capacityBonus: 15 }, reqLevel: 12 },
  { id: 'glutamine', name: { es: 'Glutamina', en: 'Glutamine' }, icon: '💚', desc: { es: 'Recuperación muscular acelerada. Más capacidad e ingresos de élite.', en: 'Accelerated muscle recovery. More capacity and elite income.' }, cost: 8000, duration: 300, effects: { capacityBonus: 20, incomeMult: 1.12 }, reqLevel: 13 },
  { id: 'zma', name: 'ZMA', icon: '🌙', desc: { es: 'Zinc, Magnesio y B6. Las clases y la reputación van a otro nivel.', en: 'Zinc, Magnesium and B6. Classes and reputation go to another level.' }, cost: 12000, duration: 360, effects: { classIncomeMult: 1.35, repPerMin: 8 }, reqLevel: 15 },
  { id: 'massgainer', name: 'Mass Gainer', icon: '🏋️', desc: { es: 'Calorías y proteína masiva. El equipamiento trabaja al máximo.', en: 'Massive calories and protein. The equipment works at its peak.' }, cost: 15000, duration: 300, effects: { equipIncomeMult: 1.4 }, reqLevel: 16 },
  { id: 'collagen', name: { es: 'Colágeno Marino', en: 'Marine Collagen' }, icon: '🦴', desc: { es: 'Piel, articulaciones y tejidos top. El gym luce impecable y las campañas pegan más.', en: 'Top-notch skin, joints and tissue. The gym looks flawless and campaigns hit harder.' }, cost: 22000, duration: 420, effects: { incomeMult: 1.3, marketingMult: 1.2 }, reqLevel: 18 },
  { id: 'multivitamin', name: { es: 'Multivitamínico Premium', en: 'Premium Multivitamin' }, icon: '🌟', desc: { es: 'El suplemento definitivo. Mejora ingresos y reputación constantemente.', en: 'The ultimate supplement. Constantly improves income and reputation.' }, cost: 30000, duration: 360, effects: { incomeMult: 1.25, repPerMin: 5 }, reqLevel: 20 },
];

// ===== FAME / PRESTIGE SHOP =====
// Reputation is SPENT here (it used to be a dead number that only gated competitions).
// Prices scale with the player's REAL rep generation (getReputationPerSecond),
// so they stay relevant at every level — same principle as overhead/events/classes.
//   - boosts: temporary, an active-play treat. cost = repRate × costSeconds.
//   - perks: permanent and leveled, the long-term sink. cost(L) = repRate × baseSeconds × growth^L.
//   - unlocks: one-shot milestones, qualitative leaps (the aspirational goals).
const FAME_SHOP = {
  boosts: [
    { id: 'boost_press',      name: { es: 'Prensa Deportiva', en: 'Sports Press' },     icon: '📰', desc: { es: 'Salís en todos lados: x2 ingreso del gimnasio.', en: 'You\'re everywhere: x2 gym income.' }, duration: 1800, costSeconds: 2400, effect: { incomeMult: 2 } },
    { id: 'boost_viral',      name: { es: 'Viral en Redes', en: 'Viral on Social' },  icon: '📱', desc: { es: 'Todos hablan de vos: x2 generación de reputación.', en: 'Everyone\'s talking about you: x2 reputation generation.' }, duration: 1200, costSeconds: 600,  effect: { repMult: 2 } },
    { id: 'boost_masterclass',name: { es: 'Clase Magistral', en: 'Masterclass' },      icon: '🧘', desc: { es: 'Un crack da una clase única: x2 ingreso de clases.', en: 'A star runs a one-of-a-kind class: x2 class income.' }, duration: 1800, costSeconds: 1000, effect: { classMult: 2 } },
    { id: 'boost_openday',    name: { es: 'Jornada Abierta', en: 'Open House' },       icon: '🚪', desc: { es: 'Puertas abiertas al barrio: +50% atracción de miembros.', en: 'Doors open to the neighborhood: +50% member attraction.' }, duration: 1200, costSeconds: 900,  effect: { memberAttractMult: 1.5 } },
  ],
  perks: [
    { id: 'perk_brand',     name: { es: 'Marca Reconocida', en: 'Recognized Brand' },   icon: '™️', desc: { es: '+6% ingreso permanente por nivel.', en: '+6% permanent income per level.' },           maxLevel: 5, baseSeconds: 1800, growth: 1.8, effect: { key: 'income',    perLevel: 0.06 } },
    { id: 'perk_suppliers', name: { es: 'Proveedores Premium', en: 'Premium Suppliers' },  icon: '🤝', desc: { es: '-4% en todos los costos por nivel.', en: '-4% on all costs per level.' },           maxLevel: 5, baseSeconds: 1500, growth: 1.8, effect: { key: 'cost',      perLevel: 0.04 } },
    { id: 'perk_loyalty',   name: { es: 'Lealtad de Marca', en: 'Brand Loyalty' },      icon: '❤️', desc: { es: 'Tus miembros son fieles: -12% robo de rivales por nivel.', en: 'Your members are loyal: -12% rival steal per level.' }, maxLevel: 3, baseSeconds: 1500, growth: 1.9, effect: { key: 'retention', perLevel: 0.12 } },
    { id: 'perk_capacity',  name: { es: 'Gimnasio de Moda', en: 'Trendy Gym' },         icon: '🔥', desc: { es: 'Todos quieren entrar: +5% capacidad de miembros por nivel.', en: 'Everyone wants in: +5% member capacity per level.' }, maxLevel: 5, baseSeconds: 1500, growth: 1.8, effect: { key: 'capacity',  perLevel: 0.05 } },
    { id: 'perk_magnet',    name: { es: 'Imán de Famosos', en: 'Celebrity Magnet' },   icon: '😎', desc: { es: 'Los VIP aparecen 15% más seguido por nivel.', en: 'VIPs show up 15% more often per level.' },  maxLevel: 3, baseSeconds: 1200, growth: 1.8, effect: { key: 'vipspeed',  perLevel: 0.15 } },
  ],
  unlocks: [
    { id: 'unlock_sponsor',  name: { es: 'Patrocinio Nacional', en: 'National Sponsorship' }, icon: '🏅', desc: { es: 'Una gran marca te banca: +15% ingreso permanente.', en: 'A major brand backs you: +15% permanent income.' },                          costSeconds: 7200,  reqLifetime: 50000 },
    { id: 'unlock_vipsalon', name: { es: 'Salón VIP Exclusivo', en: 'Exclusive VIP Lounge' }, icon: '🥂', desc: { es: 'Atención de lujo: los miembros VIP rinden +50% (plata, rep y XP).', en: 'Luxury service: VIP members pay out +50% (cash, rep and XP).' },         costSeconds: 9000,  reqLifetime: 150000 },
    { id: 'unlock_legacy',   name: { es: 'Leyenda del Fitness', en: 'Fitness Legend' },       icon: '👑', desc: { es: 'Tu fama es eterna: +10% ingreso y el piso pasivo sube de +15% a +30%.', en: 'Your fame is eternal: +10% income and the passive floor rises from +15% to +30%.' },     costSeconds: 18000, reqLifetime: 500000 },
  ]
};

// ===== RIVAL GYMS =====
const RIVAL_GYMS = [
  { id: 'barrio', name: { es: 'Garage Gym del Barrio', en: 'Neighborhood Garage Gym' }, icon: '🏚️', desc: { es: 'El vecino armó un gym en su garage. Básico pero barato, te roba principiantes.', en: 'The neighbor set up a gym in his garage. Basic but cheap, it steals your beginners.' }, memberSteal: 2, promoCost: 500, promoDuration: 900, defeatCost: 5000, defeatBonus: { income: 8, capacity: 5 }, reqLevel: 3 },
  { id: 'fitzone', name: 'FitZone Express', icon: '🏃', desc: { es: 'Cadena low-cost con máquinas nuevas. Atrae a los que buscan precio.', en: 'A low-cost chain with new machines. Attracts the bargain hunters.' }, memberSteal: 4, promoCost: 1500, promoDuration: 900, defeatCost: 15000, defeatBonus: { income: 12, capacity: 15 }, reqLevel: 5 },
  { id: 'powerhouse', name: 'PowerHouse Gym', icon: '💪', desc: { es: 'Gym hardcore para levantadores serios. Competencia directa.', en: 'A hardcore gym for serious lifters. Direct competition.' }, memberSteal: 7, promoCost: 4000, promoDuration: 900, defeatCost: 40000, defeatBonus: { income: 20, capacity: 10 }, reqLevel: 8 },
  { id: 'crossfit_box', name: { es: 'CrossFit Box del Centro', en: 'Downtown CrossFit Box' }, icon: '🤸', desc: { es: 'La moda del CrossFit. Comunidad fanática que arrastra miembros.', en: 'The CrossFit craze. A fanatic community that drags members away.' }, memberSteal: 12, promoCost: 10000, promoDuration: 900, defeatCost: 100000, defeatBonus: { income: 35, capacity: 25 }, reqLevel: 11 },
  { id: 'megafit', name: 'MegaFit Premium', icon: '💎', desc: { es: 'Gym premium con spa, pileta y todo. Difícil de competir.', en: 'A premium gym with spa, pool and everything. Hard to compete with.' }, memberSteal: 18, promoCost: 25000, promoDuration: 900, defeatCost: 250000, defeatBonus: { income: 75, capacity: 15 }, reqLevel: 15 },
  { id: 'empire', name: 'Empire Fitness', icon: '🏛️', desc: { es: 'Tu mayor rival. Una cadena enorme con recursos ilimitados. El jefe final.', en: 'Your biggest rival. A huge chain with unlimited resources. The final boss.' }, memberSteal: 30, promoCost: 60000, promoDuration: 900, defeatCost: 600000, defeatBonus: { income: 150, capacity: 30 }, reqLevel: 18 },
];

// ===== CHAMPION SYSTEM =====
const CHAMPION_STATS = ['fuerza', 'resistencia', 'velocidad', 'tecnica', 'stamina', 'mentalidad'];
const CHAMPION_STAT_ICONS = {
  fuerza: '💪', resistencia: '🫀', velocidad: '⚡', tecnica: '🎯', stamina: '🔋', mentalidad: '🧠'
};
const CHAMPION_STAT_NAMES = {
  fuerza: { es: 'Fuerza', en: 'Strength' }, resistencia: { es: 'Resistencia', en: 'Endurance' }, velocidad: { es: 'Velocidad', en: 'Speed' },
  tecnica: { es: 'Técnica', en: 'Technique' }, stamina: 'Stamina', mentalidad: { es: 'Mentalidad', en: 'Mindset' }
};
const CHAMPION_STAT_DESC = {
  fuerza: { es: 'Fuerza bruta. Aumenta los premios de victoria.', en: 'Brute strength. Increases victory prizes.' },
  resistencia: { es: 'Aguante físico. Reduce la fatiga al competir.', en: 'Physical stamina. Reduces fatigue when competing.' },
  velocidad: { es: 'Reflejos y explosividad. Mejora la chance de ganar.', en: 'Reflexes and explosiveness. Improves your chance to win.' },
  tecnica: { es: 'Técnica de pelea. Multiplica premios y reputación ganada.', en: 'Fighting technique. Multiplies prizes and reputation earned.' },
  stamina: { es: 'Resistencia aeróbica. Acelera la recuperación de fatiga.', en: 'Aerobic endurance. Speeds up fatigue recovery.' },
  mentalidad: { es: 'Fortaleza mental. Boost extra en competencias duras.', en: 'Mental toughness. Extra boost in tough competitions.' },
};

const CHAMPION_EQUIPMENT = [
  { id: 'gloves', name: { es: 'Guantes de Box', en: 'Boxing Gloves' }, icon: '🥊', slot: 'hands', stats: { fuerza: 3 }, cost: 5000, reqChampLevel: 1 },
  { id: 'headband', name: { es: 'Vincha Pro', en: 'Pro Headband' }, icon: '🎽', slot: 'head', stats: { velocidad: 2, mentalidad: 1 }, cost: 8000, reqChampLevel: 2 },
  { id: 'shoes', name: { es: 'Zapatillas de Competición', en: 'Competition Shoes' }, icon: '👟', slot: 'feet', stats: { velocidad: 3, stamina: 1 }, cost: 12000, reqChampLevel: 3 },
  { id: 'belt', name: { es: 'Cinturón de Fuerza', en: 'Strength Belt' }, icon: '🥋', slot: 'waist', stats: { fuerza: 4, resistencia: 2 }, cost: 20000, reqChampLevel: 4 },
  { id: 'gloves_pro', name: { es: 'Guantes Profesionales', en: 'Professional Gloves' }, icon: '🧤', slot: 'hands', stats: { fuerza: 6, tecnica: 2 }, cost: 40000, reqChampLevel: 6 },
  { id: 'shoes_elite', name: { es: 'Zapatillas Elite', en: 'Elite Shoes' }, icon: '👠', slot: 'feet', stats: { velocidad: 6, stamina: 3 }, cost: 60000, reqChampLevel: 8 },
  { id: 'belt_titan', name: { es: 'Cinturón Titán', en: 'Titan Belt' }, icon: '⚔️', slot: 'waist', stats: { fuerza: 8, resistencia: 4 }, cost: 100000, reqChampLevel: 10 },
  { id: 'crown', name: { es: 'Corona del Campeón', en: 'Champion\'s Crown' }, icon: '👑', slot: 'head', stats: { fuerza: 5, resistencia: 5, velocidad: 5, tecnica: 5, mentalidad: 5 }, cost: 250000, reqChampLevel: 15 },
];

const CHAMPION_RECRUIT_COST = 50000;
const CHAMPION_UNLOCK_LEVEL = 8;
const CHAMPION_MAX_FATIGUE = 100;
const CHAMPION_FATIGUE_PER_TRAIN = 25;   // 4 sessions before exhausted
const CHAMPION_FATIGUE_PER_COMPETE = 35; // competing is more demanding
const CHAMPION_FATIGUE_THRESHOLD = 75;   // 75+ = exhausted, can't train or compete
const CHAMPION_XP_PER_LEVEL = 100;
const CHAMPION_REWARD_MULT = 2.0;

// ===== GRAND TOURNAMENTS (High-risk circuit, "heist" style) =====
// Rare events for the champion: prepare (Readiness%) → compete → cooldown of DAYS → injury risk.
// The harsh punishment is losing the entry fee + the prep + the long cooldown; an injury leaves you to "recover"
// for a few hours (you can't compete or train). Well prepared, you rarely come out hurt — but you never "die".
const GRAND_FATIGUE_PER_ATTEMPT = 55;     // a Grand demands more than a normal competition
const GRAND_READINESS_WIN_WEIGHT = 0.35;  // 100% Readiness adds +35% to the chance to win

const GRAND_TOURNAMENTS = [
  {
    id: 'copa_elite', name: { es: 'Copa Élite Sudamericana', en: 'Elite Continental Cup' }, icon: '🌎',
    desc: { es: 'Lo mejor de cada país sudamericano. Un golpe grande, una vez al día.', en: 'The best from every country on the continent. A big score, once a day.' },
    cooldown: 86400,            // 24 h
    entryFee: 250000,           // entry fee (paid when you compete)
    minRep: 1500,
    minStat: { resistencia: 12 },
    champLevelReq: 6,
    baseWinChance: 0.30,        // at 0% Readiness (stats and prep raise it)
    concentracionSecs: 1800,    // 30 min training camp
    injury: { baseChance: 0.25, minChance: 0.06, maxHours: 4 },
    reward: { money: 1200000, rep: 800, xp: 2500 },
    floorSecs: 600,             // prize floor = 10 min of income (scales with the economy)
    title: { es: 'Rey de Sudamérica', en: 'King of the Continent' },
  },
  {
    id: 'mundial_leyendas', name: { es: 'Mundial de Leyendas', en: 'Legends World Cup' }, icon: '🌍',
    desc: { es: 'El pináculo absoluto. Preparate o no volvés a casa entero.', en: 'The absolute pinnacle. Prepare or you don\'t come home in one piece.' },
    cooldown: 259200,           // 3 days
    entryFee: 1500000,
    minRep: 5000,
    minStat: { resistencia: 25 },
    champLevelReq: 12,
    baseWinChance: 0.22,
    concentracionSecs: 3600,    // 1 h training camp
    injury: { baseChance: 0.40, minChance: 0.10, maxHours: 12 },
    reward: { money: 6000000, rep: 3000, xp: 9000 },
    floorSecs: 1800,            // floor = 30 min of income
    title: { es: 'Leyenda Mundial', en: 'World Legend' },
  },
];

// Prep items: bought BEFORE (heist style, "have your gear ready"). They raise Readiness%
// and/or lower the injury risk. Consumed when you compete (win or lose). Cost = entryFee × costMult.
const GRAND_PREP_ITEMS = [
  { id: 'pasajes',      name: { es: 'Pasajes y Visa', en: 'Flights and Visa' },  icon: '✈️', desc: { es: 'Logística para viajar. Sin esto no entrás.', en: 'Travel logistics. Without it you can\'t enter.' },          costMult: 0.20, readiness: 20, required: true },
  { id: 'concentracion',name: { es: 'Concentración', en: 'Training Camp' },     icon: '🏕️', desc: { es: 'Pretemporada dedicada. El campeón queda ocupado.', en: 'A dedicated training camp. The champion is tied up.' },     costMult: 0.15, readiness: 40, timed: true },
  { id: 'nutricion',    name: { es: 'Plan Nutricional', en: 'Nutrition Plan' },    icon: '🥗', desc: { es: 'Nutricionista de élite: peso y energía a punto.', en: 'Elite nutritionist: weight and energy dialed in.' },      costMult: 0.10, readiness: 20 },
  { id: 'medico',       name: { es: 'Kit Médico', en: 'Medical Kit' },       icon: '🩺', desc: { es: 'Cuerpo médico + seguro: reduce chance y gravedad de lesión.', en: 'Medical team + insurance: reduces injury chance and severity.' }, costMult: 0.18, readiness: 20, halvesInjury: true },
];

// ===== OPPORTUNITIES / RISKY VENTURES (same loop as Grand Tournaments, but at the GYM level) =====
// They don't depend on the champion: the business is what's at risk. If it goes wrong, the "damage" is a temporary SETBACK
// (bad press / raid / scandal) that lowers your income for a few hours — you have to recover. Same
// philosophy: well prepared, it rarely goes wrong; the real punishment is the long cooldown + losing the entry fee.
const OPP_READINESS_WIN_WEIGHT = 0.35;  // 100% Readiness adds +35% to the chance of success

const OPP_PREP_ITEMS = [
  { id: 'permisos',     name: { es: 'Papeleo y Permisos', en: 'Paperwork and Permits' }, icon: '📋', desc: { es: 'Habilitaciones en regla. Sin esto no entrás.', en: 'Permits in order. Without it you can\'t enter.' },                costMult: 0.20, readiness: 20, required: true },
  { id: 'duediligence', name: 'Due Diligence',         icon: '🔍', desc: { es: 'Investigación previa con timer. Baja mucho el riesgo.', en: 'Up-front research with a timer. Cuts the risk a lot.' },         costMult: 0.15, readiness: 40, timed: true },
  { id: 'contactos',    name: { es: 'Contactos', en: 'Connections' },           icon: '🤝', desc: { es: 'Palanca y conexiones que inclinan la balanza a tu favor.', en: 'Leverage and connections that tip the scales in your favor.' },     costMult: 0.10, readiness: 20 },
  { id: 'seguro',       name: { es: 'Seguro', en: 'Insurance' },             icon: '🛡️', desc: { es: 'Cobertura ante reveses: reduce chance y gravedad del setback.', en: 'Coverage against setbacks: reduces the setback\'s chance and severity.' }, costMult: 0.18, readiness: 20, halvesBackfire: true },
];

const OPPORTUNITIES = [
  {
    id: 'torneo_clandestino', name: { es: 'Torneo Clandestino', en: 'Underground Tournament' }, icon: '🥊',
    desc: { es: 'Apuestas fuertes en un torneo sin reglas. Plata rápida… si no aparece la policía.', en: 'High stakes in a no-rules tournament. Quick cash… if the cops don\'t show up.' },
    reqLevel: 10, reqRepLifetime: 500,
    cooldown: 43200, entryFee: 100000,         // 12 h
    baseSuccessChance: 0.42, dueDiligenceSecs: 1200,
    reward: { money: 500000, rep: 250, membersPct: 0 }, floorSecs: 400,
    backfire: { name: { es: 'Redada policial', en: 'Police Raid' }, icon: '🚔', baseChance: 0.30, minChance: 0.08, maxHours: 3, incomePenalty: 0.30 },
  },
  {
    id: 'patrocinio', name: { es: 'Patrocinio Millonario', en: 'Million-Dollar Sponsorship' }, icon: '💼',
    desc: { es: 'Una marca quiere asociarse con tu gym. Si sale bien, lluvia de plata y socios. Si sale mal, escándalo.', en: 'A brand wants to partner with your gym. If it works out, cash and members rain down. If it goes wrong, a scandal.' },
    reqLevel: 16, reqRepLifetime: 3000,
    cooldown: 172800, entryFee: 600000,        // 2 days
    baseSuccessChance: 0.38, dueDiligenceSecs: 1800,
    reward: { money: 4000000, rep: 1200, membersPct: 0.10 }, floorSecs: 1200,
    backfire: { name: { es: 'Escándalo de marca', en: 'Brand Scandal' }, icon: '📉', baseChance: 0.38, minChance: 0.10, maxHours: 8, incomePenalty: 0.30 },
  },
  {
    id: 'inmobiliaria', name: { es: 'Inversión Inmobiliaria', en: 'Real Estate Investment' }, icon: '🏗️',
    desc: { es: 'Comprás un complejo en pozo para revenderlo. La jugada más grande del tablero.', en: 'You buy a pre-construction complex to flip it. The biggest play on the board.' },
    reqLevel: 22, reqRepLifetime: 8000,
    cooldown: 259200, entryFee: 2000000,       // 3 days
    baseSuccessChance: 0.35, dueDiligenceSecs: 2400,
    reward: { money: 12000000, rep: 2000, membersPct: 0.15 }, floorSecs: 1800,
    backfire: { name: { es: 'Crisis financiera', en: 'Financial Crisis' }, icon: '💸', baseChance: 0.42, minChance: 0.12, maxHours: 12, incomePenalty: 0.35 },
  },
];

// ===== PLAYER TITLES =====
const PLAYER_TITLES = [
  { id: 'principiante', name: { es: 'Principiante', en: 'Beginner' }, icon: '🏋️', desc: { es: 'Recién empezás', en: 'Just getting started' }, check: () => true },
  { id: 'entrenador', name: { es: 'Entrenador', en: 'Trainer' }, icon: '💪', desc: { es: 'Nivel 10', en: 'Level 10' }, check: () => game.level >= 10 },
  { id: 'empresario', name: { es: 'Empresario', en: 'Entrepreneur' }, icon: '🏢', desc: { es: 'Ganá $500K total', en: 'Earn $500K total' }, check: () => game.totalMoneyEarned >= 500000 },
  { id: 'magnate', name: { es: 'Magnate', en: 'Mogul' }, icon: '👑', desc: { es: 'Ganá $5M total', en: 'Earn $5M total' }, check: () => game.totalMoneyEarned >= 5000000 },
  { id: 'franquiciado', name: { es: 'Franquiciado', en: 'Franchisee' }, icon: '🏙️', desc: { es: 'Tené 2 gyms en tu imperio', en: 'Have 2 gyms in your empire' }, check: () => getTotalGymCount() >= 2 },
  { id: 'franquicia_estrella', name: { es: 'Magnate', en: 'Mogul' }, icon: '👑', desc: { es: 'Tené 4 gyms en tu imperio', en: 'Have 4 gyms in your empire' }, check: () => getTotalGymCount() >= 4 },
  { id: 'campeon_invicto', name: { es: 'Campeón Invicto', en: 'Undefeated Champion' }, icon: '🏆', desc: '20 champion wins', check: () => game.stats.championWins >= 20 },
  { id: 'rey_sudamerica', name: { es: 'Rey de Sudamérica', en: 'King of the Continent' }, icon: '🌎', desc: { es: 'Ganá la Copa Élite Sudamericana', en: 'Win the Elite Continental Cup' }, check: () => game.grandTournaments && (game.grandTournaments.copa_elite?.wins || 0) >= 1 },
  { id: 'leyenda_mundial', name: { es: 'Leyenda Mundial', en: 'World Legend' }, icon: '🌍', desc: { es: 'Ganá el Mundial de Leyendas', en: 'Win the Legends World Cup' }, check: () => game.grandTournaments && (game.grandTournaments.mundial_leyendas?.wins || 0) >= 1 },
  { id: 'completista', name: { es: 'Completista', en: 'Completionist' }, icon: '🎖️', desc: '40 achievements', check: () => Object.values(game.achievements).filter(Boolean).length >= 40 },
  { id: 'perfeccionista', name: { es: 'Perfeccionista', en: 'Perfectionist' }, icon: '💎', desc: { es: 'Todos los achievements', en: 'All achievements' }, check: () => Object.values(game.achievements).filter(Boolean).length >= ACHIEVEMENTS.length },
  { id: 'cientifico', name: { es: 'Científico', en: 'Scientist' }, icon: '🧬', desc: { es: 'Todas las 30 skills', en: 'All 30 skills' }, check: () => game.stats.skillsResearched >= 30 },
  { id: 'arquitecto', name: { es: 'Arquitecto', en: 'Architect' }, icon: '🏗️', desc: { es: 'Todas las 6 zonas', en: 'All 6 zones' }, check: () => game.stats.zonesUnlocked >= 6 },
  { id: 'iron_legend', name: 'Iron Legend', icon: '🔥', desc: { es: 'Nivel 25 + $10M + 50 champion wins', en: 'Level 25 + $10M + 50 champion wins' }, check: () => game.level >= 25 && game.totalMoneyEarned >= 10000000 && game.stats.championWins >= 50 },
];

// ===== GYM THEMES =====
const GYM_THEMES = [
  { id: 'classic', name: { es: 'Clásico', en: 'Classic' }, icon: '🔶', cost: 0, reqLevel: 1, accent: '#f59e0b', accentGlow: '#f59e0b44', accentDark: '#b45309', bgDark: '#0a0a0f', bgCard: '#12121a' },
  { id: 'neon', name: { es: 'Neon Azul', en: 'Blue Neon' }, icon: '🔵', cost: 25000, reqLevel: 5, accent: '#3b82f6', accentGlow: '#3b82f644', accentDark: '#1d4ed8', bgDark: '#0a0a1a', bgCard: '#10102a' },
  { id: 'luxury', name: 'Luxury', icon: '💜', cost: 75000, reqLevel: 10, accent: '#a855f7', accentGlow: '#a855f744', accentDark: '#7c3aed', bgDark: '#0f0a1a', bgCard: '#18102a' },
  { id: 'power', name: 'Power Red', icon: '🔴', cost: 150000, reqLevel: 15, accent: '#ef4444', accentGlow: '#ef444444', accentDark: '#b91c1c', bgDark: '#1a0a0a', bgCard: '#2a1010' },
  { id: 'nature', name: 'Nature', icon: '💚', cost: 300000, reqLevel: 20, accent: '#22c55e', accentGlow: '#22c55e44', accentDark: '#15803d', bgDark: '#0a1a0f', bgCard: '#102a18' },
];

// ===== GYM DECORATIONS =====
const GYM_DECORATIONS = [
  { id: 'poster', name: { es: 'Poster Motivacional', en: 'Motivational Poster' }, icon: '🖼️', cost: 2000, reqLevel: 2, position: { left: '5%', top: '15%' }, bonuses: { reputation: 0.02 } },
  { id: 'planta', name: { es: 'Planta', en: 'Plant' }, icon: '🌿', cost: 3000, reqLevel: 3, position: { left: '3%', top: '65%' }, bonuses: { income: 0.01 } },
  { id: 'tv', name: { es: 'TV Grande', en: 'Big TV' }, icon: '📺', cost: 8000, reqLevel: 5, position: { left: '45%', top: '10%' }, bonuses: { capacity: 3 } },
  { id: 'espejo', name: { es: 'Espejo de Pared', en: 'Wall Mirror' }, icon: '🪞', cost: 5000, reqLevel: 4, position: { left: '88%', top: '15%' }, bonuses: { classQuality: 0.05 } },
  { id: 'fuente', name: { es: 'Fuente de Agua', en: 'Water Fountain' }, icon: '🚰', cost: 10000, reqLevel: 6, position: { left: '92%', top: '65%' }, bonuses: { income: 0.02 } },
  { id: 'parlantes', name: { es: 'Parlantes', en: 'Speakers' }, icon: '🔊', cost: 15000, reqLevel: 8, position: { left: '25%', top: '10%' }, bonuses: { classQuality: 0.05 } },
  { id: 'bandera', name: { es: 'Bandera del Gym', en: 'Gym Flag' }, icon: '🚩', cost: 20000, reqLevel: 10, position: { left: '65%', top: '8%' }, bonuses: { reputation: 0.05 } },
  { id: 'trofeos', name: { es: 'Trofeos Vitrina', en: 'Trophy Case' }, icon: '🏆', cost: 50000, reqLevel: 12, position: { left: '75%', top: '15%' }, bonuses: { compReward: 0.10 } },
  { id: 'piso', name: { es: 'Piso Premium', en: 'Premium Flooring' }, icon: '🟫', cost: 100000, reqLevel: 15, position: { left: '50%', top: '85%' }, bonuses: { income: 0.03 } },
  { id: 'led', name: { es: 'Luces LED', en: 'LED Lights' }, icon: '💡', cost: 200000, reqLevel: 18, position: { left: '50%', top: '3%' }, bonuses: { income: 0.02, capacity: 5 } },
];

// ===== TAB WALKTHROUGHS =====
// First-visit modal content for each tab
const TAB_WALKTHROUGHS = {
  gym: {
    icon: '🏠', title: { es: 'Tu Gimnasio', en: 'Your Gym' }, wiki: 'gym',
    intro: { es: 'Esta es la pantalla principal de Iron Empire. Acá ves en tiempo real todo lo que pasa en tu gym: ingresos, socios activos, reputación y nivel.', en: 'This is the main screen of Iron Empire. Here you see in real time everything happening at your gym: income, active members, reputation and level.' },
    tips: { es: [
      '💰 El ingreso por segundo depende de tus máquinas, staff y socios activos.',
      '👥 Los socios llegan solos con el tiempo, pero el marketing y los eventos los aceleran.',
      '⭐ La reputación desbloquea competencias y mejora tus posibilidades de crecer.',
      '📈 Subí de nivel ganando XP: comprá equipos, completá logros y ganás experiencia.',
      '🏅 El bono diario y las misiones te dan recursos extra todos los días.',
    ], en: [
      '💰 Income per second depends on your equipment, staff and active members.',
      '👥 Members come on their own over time, but marketing and events speed it up.',
      '⭐ Reputation unlocks competitions and improves your chances to grow.',
      '📈 Level up by earning XP: buy equipment, complete achievements and gain experience.',
      '🏅 The daily bonus and missions give you extra resources every day.',
    ] },
  },
  equipment: {
    icon: '🏋️', title: { es: 'Máquinas', en: 'Equipment' }, wiki: 'equipment',
    intro: { es: 'Las máquinas son la base de tu ingreso. Cada una genera plata por segundo y atrae socios a tu gym.', en: 'Equipment is the foundation of your income. Each piece generates cash per second and attracts members to your gym.' },
    tips: { es: [
      '🔧 Comprá y mejorá máquinas para aumentar ingresos y capacidad. El nivel máximo de cada máquina es tu nivel de jugador.',
      '⚠️ Las máquinas se rompen aleatoriamente — tenés que repararlas para que sigan funcionando.',
      '⏱️ Mejorar una máquina toma tiempo real (más nivel = más tiempo). Podés ver el progreso en la barra.',
      '🧹 Contratar un Limpiador reduce la chance de que se rompan las máquinas.',
      '🔬 El árbol de habilidades tiene upgrades para reducir costos, aumentar ingresos y acelerar reparaciones.',
    ], en: [
      '🔧 Buy and upgrade equipment to increase income and capacity. The max level of each machine is your player level.',
      '⚠️ Machines break down randomly — you have to repair them to keep them running.',
      '⏱️ Upgrading a machine takes real time (higher level = more time). You can see the progress in the bar.',
      '🧹 Hiring a Cleaner reduces the chance that machines break down.',
      '🔬 The skill tree has upgrades to reduce costs, increase income and speed up repairs.',
    ] },
  },
  staff: {
    icon: '👥', title: 'Staff', wiki: 'staff',
    intro: { es: 'El staff trabaja para vos. Cada empleado tiene un rol distinto y bonos únicos que mejoran tu gym pasivamente.', en: 'The staff works for you. Each employee has a different role and unique bonuses that improve your gym passively.' },
    tips: { es: [
      '💼 Contratá staff para desbloquear sus efectos. Cada uno tiene un bonus diferente (más socios, más ingresos, clases, etc.).',
      '📚 Entrenás al staff para subir su nivel y potenciar sus efectos. El entrenamiento toma tiempo real.',
      '🤒 El staff puede enfermarse aleatoriamente y queda inactivo hasta recuperarse.',
      '➕ Podés contratar múltiples copias del mismo empleado para amplificar su efecto.',
      '💰 El Gerente reduce costos de todo y es clave en etapas avanzadas.',
    ], en: [
      '💼 Hire staff to unlock their effects. Each one has a different bonus (more members, more income, classes, etc.).',
      '📚 Train staff to raise their level and boost their effects. Training takes real time.',
      '🤒 Staff can get sick randomly and stay inactive until they recover.',
      '➕ You can hire multiple copies of the same employee to amplify their effect.',
      '💰 The Manager reduces all costs and is key in the late game.',
    ] },
  },
  classes: {
    icon: '🧘', title: { es: 'Clases', en: 'Classes' }, wiki: 'classes',
    intro: { es: 'Las clases son actividades que dictás en tu gym. Cada clase necesita un instructor propio que la desbloquea y mejora.', en: 'Classes are activities you run at your gym. Each class needs its own instructor who unlocks and improves it.' },
    tips: { es: [
      '👨‍🏫 Contratá un instructor para desbloquear su clase. Sin instructor, la clase está bloqueada.',
      '⬆️ Mejorá al instructor (nivel 1-5) para aumentar las ganancias de la clase (+20% por nivel).',
      '💸 El instructor cobra una comisión (15%) de lo que genera la clase — no tiene sueldo fijo.',
      '⏱️ Iniciá una clase → esperá a que termine → la recompensa es automática. Después entra en cooldown.',
      '⭐ La calidad sube con el nivel del instructor y del equipamiento requerido.',
    ], en: [
      '👨‍🏫 Hire an instructor to unlock their class. Without an instructor, the class is locked.',
      '⬆️ Upgrade the instructor (level 1-5) to increase the class earnings (+20% per level).',
      '💸 The instructor takes a commission (15%) of what the class generates — they have no fixed salary.',
      '⏱️ Start a class → wait for it to finish → the reward is automatic. Then it goes on cooldown.',
      '⭐ Quality goes up with the instructor\'s level and the required equipment.',
    ] },
  },
  supplements: {
    icon: '🧃', title: { es: 'Suplementos', en: 'Supplements' }, wiki: 'supplements',
    intro: { es: 'Los suplementos dan boosts temporales a distintos aspectos de tu gym. Pero ojo: usarlos muy seguido reduce su efecto.', en: 'Supplements give temporary boosts to different aspects of your gym. But watch out: using them too often reduces their effect.' },
    tips: { es: [
      '⚡ Cada suplemento da un efecto distinto (más socios, más ingresos, más rep, etc.) por un tiempo limitado.',
      '⚠️ Tolerancia: usar el mismo suplemento muy seguido lo hace menos efectivo (4 niveles: 100% → 85% → 65% → 45%).',
      '📉 La tolerancia baja si dejás pasar tiempo sin usarlo — el cuerpo se recupera.',
      '🎯 Variá los suplementos para maximizar los beneficios y evitar caer en dependencia.',
      '💡 Revisá el medidor de tolerancia antes de comprar — si ya está alto, esperá o probá otro.',
    ], en: [
      '⚡ Each supplement gives a different effect (more members, more income, more rep, etc.) for a limited time.',
      '⚠️ Tolerance: using the same supplement too often makes it less effective (4 levels: 100% → 85% → 65% → 45%).',
      '📉 Tolerance drops if you let time pass without using it — the body recovers.',
      '🎯 Vary your supplements to maximize the benefits and avoid building dependency.',
      '💡 Check the tolerance meter before buying — if it\'s already high, wait or try another one.',
    ] },
  },
  marketing: {
    icon: '📢', title: 'Marketing', wiki: 'marketing',
    intro: { es: 'El marketing atrae nuevos socios a tu gym. Hay dos tipos: campañas continuas (siempre activas) y campañas de impacto (explosión puntual).', en: 'Marketing attracts new members to your gym. There are two types: always-on campaigns (continuous) and burst campaigns (one-time spikes).' },
    tips: { es: [
      '🔄 Campañas siempre activas (Flyers, WhatsApp, Instagram, Google Ads): las activás y te generan socios y reputación de forma constante mientras las pagás.',
      '⚡ Campañas de impacto (YouTube, Radio, TV, Celebrity…): un boost grande pero temporal, con cooldown entre usos.',
      '📊 Revisá el ROI de cada campaña activa — algunas generan más por peso invertido que otras.',
      '🔬 El árbol de habilidades puede reducir costos, extender duración y potenciar efectos de marketing.',
      '💡 Combiná campañas siempre activas (base sólida) con impactos puntuales para máximo crecimiento.',
    ], en: [
      '🔄 Always-on campaigns (Flyers, WhatsApp, Instagram, Google Ads): turn them on and they generate members and reputation steadily while you pay for them.',
      '⚡ Burst campaigns (YouTube, Radio, TV, Celebrity…): a big but temporary boost, with a cooldown between uses.',
      '📊 Check the ROI of each active campaign — some generate more per dollar invested than others.',
      '🔬 The skill tree can reduce costs, extend duration and boost marketing effects.',
      '💡 Combine always-on campaigns (a solid base) with one-time bursts for maximum growth.',
    ] },
  },
  expansion: {
    icon: '🏗️', title: { es: 'Instalaciones', en: 'Facilities' }, wiki: 'expansion',
    intro: { es: 'Expandí tu gym construyendo nuevas zonas. Cada zona aumenta tu capacidad máxima de socios y genera ingresos extra.', en: 'Expand your gym by building new zones. Each zone increases your maximum member capacity and generates extra income.' },
    tips: { es: [
      '🏢 Hay 6 zonas disponibles: desde el Primer Piso hasta la Arena. Cada una tiene un costo y tiempo de construcción.',
      '⏱️ Construir una zona lleva tiempo real (de minutos a horas). No podés cancelar una vez iniciada.',
      '💰 Cada zona activa suma rent diario a tus costos operativos. Chequeá que tu ingreso lo soporte.',
      '🏠 A nivel 14 podés comprar la propiedad ($250K) y eliminar el alquiler para siempre.',
      '🔬 Las habilidades de Infraestructura reducen costos, aceleran construcción y permiten construir varias zonas a la vez.',
    ], en: [
      '🏢 There are 6 zones available: from the First Floor to the Arena. Each has a cost and a build time.',
      '⏱️ Building a zone takes real time (minutes to hours). You can\'t cancel once it\'s started.',
      '💰 Each active zone adds daily rent to your operating costs. Make sure your income can support it.',
      '🏠 At level 14 you can buy the property ($250K) and eliminate rent forever.',
      '🔬 Infrastructure skills reduce costs, speed up construction and let you build several zones at once.',
    ] },
  },
  skills: {
    icon: '🔬', title: { es: 'Árbol de Habilidades', en: 'Skill Tree' }, wiki: 'skills',
    intro: { es: 'El árbol de habilidades son mejoras permanentes para tu gym. Se organizan en 6 ramas y PERSISTEN al hacer prestige.', en: 'The skill tree is permanent upgrades for your gym. They\'re organized into 6 branches and PERSIST through prestige.' },
    tips: { es: [
      '🌿 6 ramas: Equipamiento, Marketing, Staff, Socios, Infraestructura y Competencias. Cada una tiene 5 habilidades.',
      '💎 Las habilidades persisten al hacer prestige — son tu inversión más duradera del juego.',
      '📈 Las primeras habilidades de cada rama son más baratas; las finales cuestan millones.',
      '🎯 Priorizá las ramas que más usás: si hacés muchas clases, el árbol de Staff es clave.',
      '🔓 Algunas habilidades requieren cierto nivel de jugador para desbloquearse.',
    ], en: [
      '🌿 6 branches: Equipment, Marketing, Staff, Members, Infrastructure and Competitions. Each has 5 skills.',
      '💎 Skills persist through prestige — they\'re your most lasting investment in the game.',
      '📈 The first skills of each branch are cheaper; the final ones cost millions.',
      '🎯 Prioritize the branches you use most: if you run a lot of classes, the Staff tree is key.',
      '🔓 Some skills require a certain player level to unlock.',
    ] },
  },
  champion: {
    icon: '🏆', title: { es: 'Campeón', en: 'Champion' }, wiki: 'champion',
    intro: { es: 'Reclutá un peleador élite para dirigirlo al campeonato. El campeón tiene 6 stats entrenables y compite por premios dobles.', en: 'Recruit an elite fighter to lead to the championship. The champion has 6 trainable stats and competes for double prizes.' },
    tips: { es: [
      '💪 Hay 6 stats: Fuerza, Resistencia, Velocidad, Técnica, Stamina y Mentalidad. Cada uno cumple un rol distinto en combate.',
      '⚡ La Fatiga es el recurso clave: entrenar y competir la sube. Cuando está muy alta, no podés hacer nada.',
      '🕐 No se puede pagar para recuperarse — hay que esperar. La Stamina acelera la recuperación.',
      '🏅 Con campeón activo, ganás el doble en todas las competencias.',
      '🛡️ El equipamiento suma stats pasivos — compralo cuando puedas para potenciar al campeón.',
      '🌟 Más adelante se abren los Grandes Torneos: golpes raros de premio enorme. Prepará al campeón antes (pasajes, concentración, kit médico) o arriesgate a una lesión.',
    ], en: [
      '💪 There are 6 stats: Strength, Endurance, Speed, Technique, Stamina and Mindset. Each plays a different role in combat.',
      '⚡ Fatigue is the key resource: training and competing raise it. When it\'s too high, you can\'t do anything.',
      '🕐 You can\'t pay to recover — you have to wait. Stamina speeds up recovery.',
      '🏅 With an active champion, you earn double in all competitions.',
      '🛡️ Equipment adds passive stats — buy it when you can to boost the champion.',
      '🌟 Later on the Grand Tournaments open up: rare events with huge prizes. Prepare the champion first (flights, training camp, medical kit) or risk an injury.',
    ] },
  },
  rivals: {
    icon: '🏪', title: { es: 'Rivales', en: 'Rivals' }, wiki: 'rivals',
    intro: { es: 'Hay 6 gimnasios rivales que te roban socios pasivamente. Podés invertir para frenarlos o derrotarlos definitivamente.', en: 'There are 6 rival gyms that steal your members passively. You can invest to slow them down or defeat them for good.' },
    tips: { es: [
      '📉 Los rivales te roban socios cada cierto tiempo — cuanto más fuerte el rival, más socios perdés.',
      '📣 Promo (temporal): gastás plata para hacer una campaña que frena el robo por un tiempo.',
      '🥊 Derrota (permanente): invertís mucho más, pero el rival queda fuera de juego para siempre y te da un bonus.',
      '💡 Los primeros rivales son baratos de eliminar — priorizalos antes de que los más fuertes te saquen muchos socios.',
      '🔬 Habilidades de Marketing reducen la cantidad de socios que te roban los rivales.',
    ], en: [
      '📉 Rivals steal your members every so often — the stronger the rival, the more members you lose.',
      '📣 Promo (temporary): spend cash to run a campaign that stops the stealing for a while.',
      '🥊 Defeat (permanent): invest a lot more, but the rival is out of the game forever and gives you a bonus.',
      '💡 The first rivals are cheap to eliminate — prioritize them before the stronger ones take a lot of your members.',
      '🔬 Marketing skills reduce the number of members rivals steal from you.',
    ] },
  },
  vip: {
    icon: '⭐', title: { es: 'Miembros VIP', en: 'VIP Members' }, wiki: 'vip',
    intro: { es: 'Cada ciertos minutos aparece un potencial socio VIP. Si cumplís sus requisitos, lo aceptás y te da un bonus especial.', en: 'Every few minutes a potential VIP member appears. If you meet their requirements, you accept them and get a special bonus.' },
    tips: { es: [
      '⏰ Los VIPs aparecen cada 4-7 minutos. Tenés una ventana de tiempo para aceptarlos antes de que se vayan.',
      '✅ Cada VIP tiene requisitos específicos (nivel mínimo, reputación, equipamiento, etc.). Podés ver cuáles cumplís.',
      '🎁 Aceptar un VIP da bonificaciones: más ingresos, más socios, efectos especiales según el tipo.',
      '🔔 El punto rojo en la sidebar te avisa cuando hay un VIP esperando.',
      '📈 Cuanto más alto tu nivel y más equipada esté tu gym, más VIPs de alto valor van a aparecer.',
    ], en: [
      '⏰ VIPs appear every 4-7 minutes. You have a window of time to accept them before they leave.',
      '✅ Each VIP has specific requirements (minimum level, reputation, equipment, etc.). You can see which ones you meet.',
      '🎁 Accepting a VIP gives bonuses: more income, more members, special effects depending on the type.',
      '🔔 The red dot in the sidebar tells you when a VIP is waiting.',
      '📈 The higher your level and the better equipped your gym, the more high-value VIPs will appear.',
    ] },
  },
  missions: {
    icon: '📋', title: { es: 'Misiones Diarias', en: 'Daily Missions' }, wiki: 'missions',
    intro: { es: 'Cada día tenés 3 misiones aleatorias para completar. Son objetivos cortos que te dan XP y plata extra.', en: 'Each day you get 3 random missions to complete. They\'re short objectives that give you XP and extra cash.' },
    tips: { es: [
      '📅 Las misiones se renuevan todos los días. Si no las completás, se pierden.',
      '🎯 Cada misión tiene un objetivo claro: ganar X plata, conseguir Y socios, completar Z clases, etc.',
      '🏆 Si completás las 3 misiones del día, recibís un bonus adicional.',
      '⚡ Las misiones son un buen incentivo para probar sistemas que no usás seguido.',
      '🔔 El punto rojo en la sidebar te avisa cuando tenés misiones con recompensa lista.',
    ], en: [
      '📅 Missions refresh every day. If you don\'t complete them, they\'re lost.',
      '🎯 Each mission has a clear objective: earn X cash, get Y members, complete Z classes, etc.',
      '🏆 If you complete all 3 missions of the day, you get an extra bonus.',
      '⚡ Missions are a good incentive to try systems you don\'t use often.',
      '🔔 The red dot in the sidebar tells you when you have missions with a reward ready.',
    ] },
  },
  achievements: {
    icon: '🎖️', title: { es: 'Logros', en: 'Achievements' }, wiki: 'achievements',
    intro: { es: 'Los logros son metas que el juego verifica automáticamente. Al cumplirlas, ganás XP y reconocimiento.', en: 'Achievements are goals the game checks automatically. When you meet them, you earn XP and recognition.' },
    tips: { es: [
      '🤖 No hay que reclamarlos manualmente — el juego los detecta solo cuando cumplís las condiciones.',
      '📈 Los logros son la principal fuente de XP además del gameplay normal.',
      '📋 Hay 61 logros que cubren todos los sistemas del juego: socios, plata, staff, competencias, etc.',
      '🔍 Revisá los logros para saber qué metas te faltan y planificar tu próximo objetivo.',
      '🏅 Completar logros desbloquea títulos para tu perfil.',
    ], en: [
      '🤖 You don\'t have to claim them manually — the game detects them on its own when you meet the conditions.',
      '📈 Achievements are the main source of XP besides normal gameplay.',
      '📋 There are 61 achievements covering every system in the game: members, cash, staff, competitions, etc.',
      '🔍 Check the achievements to see which goals you\'re missing and plan your next objective.',
      '🏅 Completing achievements unlocks titles for your profile.',
    ] },
  },
  profile: {
    icon: '👤', title: { es: 'Perfil', en: 'Profile' }, wiki: 'missions',
    intro: { es: 'Tu perfil muestra toda tu historia en el juego: estadísticas de toda tu carrera, logros y el título que te representa.', en: 'Your profile shows your whole history in the game: career-wide stats, achievements and the title that represents you.' },
    tips: { es: [
      '📊 Las estadísticas acumuladas (total de plata, socios atendidos, competencias ganadas, etc.) nunca se borran, ni con prestige.',
      '🏅 Los títulos se desbloquean completando logros. Elegí el que más te guste para mostrar.',
      '📈 Es un buen lugar para revisar qué tan activo fuiste en cada sistema del juego.',
    ], en: [
      '📊 Cumulative stats (total cash, members served, competitions won, etc.) are never erased, not even by prestige.',
      '🏅 Titles are unlocked by completing achievements. Pick the one you like best to display.',
      '📈 It\'s a good place to review how active you were in each system of the game.',
    ] },
  },
  prestige: {
    icon: '🏙️', title: { es: 'Ciudad / Franquicia', en: 'City / Franchise' }, wiki: 'prestige',
    intro: { es: 'Acá expandís tu imperio abriendo sucursales en otros barrios de Buenos Aires. Cada una genera plata sola, sin que la gestiones.', en: 'Here you expand your empire by opening branches in other LA neighborhoods. Each one generates cash on its own, without you managing it.' },
    tips: { es: [
      '🏙️ Tu gimnasio principal es el que gestionás en las demás pestañas. Las sucursales son ingreso 100% pasivo.',
      '💵 Cada sucursal cae directo en tu billetera, en todo momento (online y offline). No tiene roturas ni costos.',
      '⬆️ Ampliá una sucursal para que rinda más. Cuanto más cara la zona, más genera.',
      '⭐ Las estrellas de franquicia suben con la plata TOTAL ganada por tu imperio — nunca bajan, y dan +25% ingresos c/u.',
      '🏆 El leaderboard global rankea por plata total ganada.',
    ], en: [
      '🏙️ Your main gym is the one you manage in the other tabs. Branches are 100% passive income.',
      '💵 Each branch drops straight into your wallet, at all times (online and offline). It has no breakdowns or costs.',
      '⬆️ Expand a branch to make it earn more. The pricier the neighborhood, the more it generates.',
      '⭐ Franchise stars rise with the TOTAL cash earned by your empire — they never drop, and each gives +25% income.',
      '🏆 The global leaderboard ranks by total cash earned.',
    ] },
  },
};

// ===== WIKI CONTENT =====
const WIKI_CONTENT = [
  {
    id: 'start', icon: '🎮', title: { es: 'Inicio rápido', en: 'Quick Start' },
    content: { es:
      '<p>Iron Empire es un juego idle/tycoon donde manejás un gimnasio desde cero. El objetivo es crecer, mejorar y eventualmente abrir franquicias.</p>' +
      '<p><strong>El ciclo básico:</strong></p>' +
      '<ul><li>Comprá y mejorá <strong>máquinas</strong> para aumentar ingresos por segundo.</li>' +
      '<li>Contratá <strong>staff</strong> para desbloquear funciones y bonos pasivos.</li>' +
      '<li>Usá <strong>marketing</strong> para atraer socios.</li>' +
      '<li>Completá <strong>misiones diarias</strong> y <strong>logros</strong> para ganar XP y subir de nivel.</li>' +
      '<li>Expandite con <strong>nuevas zonas</strong> e invertí en el <strong>árbol de habilidades</strong>.</li>' +
      '<li>Cuando tengas suficiente, abrí <strong>nuevas sucursales</strong> en otros barrios para expandir tu imperio.</li></ul>' +
      '<div class="wiki-tip-box">💡 <strong>Tip de inicio:</strong> Completá el tutorial, luego comprá la Cinta de Correr y contratá un Recepcionista. Eso te da la base para crecer.</div>',
      en:
      '<p>Iron Empire is an idle/tycoon game where you run a gym from scratch. The goal is to grow, improve and eventually open franchises.</p>' +
      '<p><strong>The basic loop:</strong></p>' +
      '<ul><li>Buy and upgrade <strong>equipment</strong> to increase income per second.</li>' +
      '<li>Hire <strong>staff</strong> to unlock features and passive bonuses.</li>' +
      '<li>Use <strong>marketing</strong> to attract members.</li>' +
      '<li>Complete <strong>daily missions</strong> and <strong>achievements</strong> to earn XP and level up.</li>' +
      '<li>Expand with <strong>new zones</strong> and invest in the <strong>skill tree</strong>.</li>' +
      '<li>When you have enough, open <strong>new branches</strong> in other neighborhoods to expand your empire.</li></ul>' +
      '<div class="wiki-tip-box">💡 <strong>Starter tip:</strong> Complete the tutorial, then buy the Treadmill and hire a Receptionist. That gives you the base to grow.</div>' },
  },
  {
    id: 'gym', icon: '🏠', title: { es: 'Tu Gimnasio', en: 'Your Gym' },
    content: { es:
      '<p>La pantalla principal muestra el estado de tu gym en tiempo real.</p>' +
      '<p><strong>Métricas clave:</strong></p>' +
      '<ul><li><strong>💰 Ingresos/s:</strong> suma de todas las máquinas × bonos de staff y habilidades.</li>' +
      '<li><strong>👥 Socios:</strong> activos vs capacidad máxima. Si llegás al máximo, dejás de atraer nuevos.</li>' +
      '<li><strong>⭐ Reputación:</strong> desbloquea competencias, VIPs y hace al gym más atractivo.</li>' +
      '<li><strong>📈 Nivel y XP:</strong> la curva es <em>100 × 1.40^(nivel-1)</em>. Sube comprando equipos, dando clases, ganando competencias y completando logros y misiones.</li></ul>' +
      '<p><strong>Costos operativos diarios:</strong></p>' +
      '<ul><li>Alquiler base: $60/día</li>' +
      '<li>Alquiler por zona activa: $30/zona/día</li>' +
      '<li>Servicios: $2 × nivel total de equipamiento / día</li>' +
      '<li>Salarios de staff: ~$323/día (todos contratados)</li></ul>' +
      '<div class="wiki-tip-box">💡 Si tus costos superan tus ingresos, estás perdiendo plata. Comprá la propiedad a nivel 14 ($250K) para eliminar el alquiler para siempre.</div>',
      en:
      '<p>The main screen shows your gym\'s status in real time.</p>' +
      '<p><strong>Key metrics:</strong></p>' +
      '<ul><li><strong>💰 Income/s:</strong> the sum of all equipment × staff and skill bonuses.</li>' +
      '<li><strong>👥 Members:</strong> active vs maximum capacity. If you hit the max, you stop attracting new ones.</li>' +
      '<li><strong>⭐ Reputation:</strong> unlocks competitions, VIPs and makes the gym more attractive.</li>' +
      '<li><strong>📈 Level and XP:</strong> the curve is <em>100 × 1.40^(level-1)</em>. It rises by buying equipment, running classes, winning competitions and completing achievements and missions.</li></ul>' +
      '<p><strong>Daily operating costs:</strong></p>' +
      '<ul><li>Base rent: $60/day</li>' +
      '<li>Rent per active zone: $30/zone/day</li>' +
      '<li>Utilities: $2 × total equipment level / day</li>' +
      '<li>Staff salaries: ~$323/day (all hired)</li></ul>' +
      '<div class="wiki-tip-box">💡 If your costs exceed your income, you\'re losing money. Buy the property at level 14 ($250K) to eliminate rent forever.</div>' },
  },
  {
    id: 'equipment', icon: '🏋️', title: { es: 'Máquinas', en: 'Equipment' },
    content: { es:
      '<p>Hay 12 máquinas disponibles. Cada una se compra, se mejora y genera ingresos y capacidad.</p>' +
      '<p><strong>Mecánicas clave:</strong></p>' +
      '<ul><li><strong>Nivel máximo:</strong> igual a tu nivel de jugador. No podés mejorar una máquina más allá de tu nivel.</li>' +
      '<li><strong>Tiempo de mejora:</strong> 20 segundos × nivel. Una mejora al nivel 10 tarda ~3 minutos.</li>' +
      '<li><strong>Breakdown:</strong> hay una chance de 0.3% cada 30 segundos de que una máquina se rompa. Reparala para que vuelva a funcionar.</li>' +
      '<li><strong>Costo de reparación:</strong> crece con el nivel de la máquina.</li></ul>' +
      '<p><strong>Habilidades relacionadas (rama Equipamiento):</strong></p>' +
      '<ul><li>Reducción de costos de compra/mejora</li>' +
      '<li>Boost de ingresos por máquina</li>' +
      '<li>Reducción de chance de breakdown</li>' +
      '<li>Aceleración de reparaciones y upgrades</li></ul>' +
      '<div class="wiki-tip-box">💡 Mejorá las máquinas más baratas de mantener primero. Un Limpiador contratado reduce significativamente los breakdowns.</div>',
      en:
      '<p>There are 12 machines available. Each one is bought, upgraded and generates income and capacity.</p>' +
      '<p><strong>Key mechanics:</strong></p>' +
      '<ul><li><strong>Max level:</strong> equal to your player level. You can\'t upgrade a machine beyond your level.</li>' +
      '<li><strong>Upgrade time:</strong> 20 seconds × level. An upgrade at level 10 takes ~3 minutes.</li>' +
      '<li><strong>Breakdown:</strong> there\'s a 0.3% chance every 30 seconds that a machine breaks. Repair it to get it running again.</li>' +
      '<li><strong>Repair cost:</strong> grows with the machine\'s level.</li></ul>' +
      '<p><strong>Related skills (Equipment branch):</strong></p>' +
      '<ul><li>Reduced purchase/upgrade costs</li>' +
      '<li>Income boost per machine</li>' +
      '<li>Reduced breakdown chance</li>' +
      '<li>Faster repairs and upgrades</li></ul>' +
      '<div class="wiki-tip-box">💡 Upgrade the cheapest-to-maintain machines first. Hiring a Cleaner significantly reduces breakdowns.</div>' },
  },
  {
    id: 'staff', icon: '👥', title: 'Staff',
    content: { es:
      '<p>Hay 8 tipos de empleados. Cada uno tiene un rol único que mejora distintos aspectos del gym.</p>' +
      '<p><strong>Roles disponibles:</strong></p>' +
      '<ul><li>🧾 <strong>Recepcionista:</strong> atrae más socios pasivamente.</li>' +
      '<li>🧹 <strong>Limpiador:</strong> reduce breakdowns de máquinas.</li>' +
      '<li>🧑‍🏫 <strong>Instructor:</strong> permite dictar clases y mejora su calidad.</li>' +
      '<li>💊 <strong>Nutricionista:</strong> boost a ingresos por socio.</li>' +
      '<li>📣 <strong>Community Manager:</strong> genera reputación pasiva.</li>' +
      '<li>🏥 <strong>Médico:</strong> reduce duración de enfermedades del staff.</li>' +
      '<li>🔧 <strong>Técnico:</strong> reduce tiempo de reparación de máquinas.</li>' +
      '<li>💼 <strong>Gerente:</strong> boost general a todos los ingresos.</li></ul>' +
      '<p><strong>Mecánicas de staff:</strong></p>' +
      '<ul><li><strong>Entrenamiento:</strong> subí el nivel del empleado pagando plata + tiempo. Cada nivel amplifica su efecto.</li>' +
      '<li><strong>Enfermedad:</strong> 0.5% de chance cada 60 segundos de que se enferme. Queda inactivo hasta recuperarse.</li>' +
      '<li><strong>Extras:</strong> podés contratar múltiples copias del mismo empleado para multiplicar su efecto.</li></ul>',
      en:
      '<p>There are 8 types of employees. Each one has a unique role that improves different aspects of the gym.</p>' +
      '<p><strong>Available roles:</strong></p>' +
      '<ul><li>🧾 <strong>Receptionist:</strong> attracts more members passively.</li>' +
      '<li>🧹 <strong>Cleaner:</strong> reduces machine breakdowns.</li>' +
      '<li>🧑‍🏫 <strong>Instructor:</strong> lets you run classes and improves their quality.</li>' +
      '<li>💊 <strong>Nutritionist:</strong> boosts income per member.</li>' +
      '<li>📣 <strong>Community Manager:</strong> generates passive reputation.</li>' +
      '<li>🏥 <strong>Doctor:</strong> reduces the duration of staff illnesses.</li>' +
      '<li>🔧 <strong>Technician:</strong> reduces machine repair time.</li>' +
      '<li>💼 <strong>Manager:</strong> a general boost to all income.</li></ul>' +
      '<p><strong>Staff mechanics:</strong></p>' +
      '<ul><li><strong>Training:</strong> raise the employee\'s level by paying cash + time. Each level amplifies their effect.</li>' +
      '<li><strong>Illness:</strong> 0.5% chance every 60 seconds of getting sick. They stay inactive until they recover.</li>' +
      '<li><strong>Extras:</strong> you can hire multiple copies of the same employee to multiply their effect.</li></ul>' },
  },
  {
    id: 'classes', icon: '🧘', title: { es: 'Clases', en: 'Classes' },
    content: { es:
      '<p>Las clases son actividades grupales que generan ingresos y reputación. Hay 8 tipos, cada una con su propio instructor.</p>' +
      '<p><strong>Sistema de instructores:</strong></p>' +
      '<ul><li>Cada clase tiene un instructor dedicado que debés contratar para desbloquearla.</li>' +
      '<li>Los instructores tienen niveles del 1 al 5. Cada nivel aumenta las ganancias de la clase en +20%.</li>' +
      '<li>El instructor cobra una comisión del 15% sobre las ganancias brutas de la clase (no tiene sueldo fijo).</li>' +
      '<li>El costo de mejora del instructor sube con cada nivel.</li></ul>' +
      '<p><strong>Cómo funcionan las clases:</strong></p>' +
      '<ul><li>Iniciás una clase → esperás a que termine → recibís la recompensa automáticamente (menos la comisión).</li>' +
      '<li>Después entra en cooldown antes de poder dictarla de nuevo.</li>' +
      '<li>El costo de inicio escala +15% por nivel del jugador. La recompensa escala +20%.</li></ul>' +
      '<p><strong>Calidad de clase:</strong></p>' +
      '<ul><li>Sube con el nivel del instructor (+20%/niv) y del equipamiento requerido (+5%/niv).</li>' +
      '<li>Mayor calidad = más ingresos por clase.</li></ul>' +
      '<div class="wiki-tip-box">💡 Invertí en tus instructores — un instructor nivel 5 genera mucha más plata que uno nivel 1, y la comisión siempre es 15%.</div>',
      en:
      '<p>Classes are group activities that generate income and reputation. There are 8 types, each with its own instructor.</p>' +
      '<p><strong>Instructor system:</strong></p>' +
      '<ul><li>Each class has a dedicated instructor you must hire to unlock it.</li>' +
      '<li>Instructors have levels 1 through 5. Each level increases the class earnings by +20%.</li>' +
      '<li>The instructor takes a 15% commission on the class\'s gross earnings (no fixed salary).</li>' +
      '<li>The instructor\'s upgrade cost rises with each level.</li></ul>' +
      '<p><strong>How classes work:</strong></p>' +
      '<ul><li>You start a class → wait for it to finish → receive the reward automatically (minus the commission).</li>' +
      '<li>Then it goes on cooldown before you can run it again.</li>' +
      '<li>The start cost scales +15% per player level. The reward scales +20%.</li></ul>' +
      '<p><strong>Class quality:</strong></p>' +
      '<ul><li>Rises with the instructor\'s level (+20%/lvl) and the required equipment (+5%/lvl).</li>' +
      '<li>Higher quality = more income per class.</li></ul>' +
      '<div class="wiki-tip-box">💡 Invest in your instructors — a level 5 instructor generates much more cash than a level 1, and the commission is always 15%.</div>' },
  },
  {
    id: 'supplements', icon: '🧃', title: { es: 'Suplementos', en: 'Supplements' },
    content: { es:
      '<p>Los suplementos dan boosts temporales. Hay 8 tipos, cada uno con un efecto distinto. El truco está en la tolerancia.</p>' +
      '<p><strong>Sistema de tolerancia:</strong></p>' +
      '<ul><li>Cada vez que comprás el mismo suplemento, sube su nivel de tolerancia (0→1→2→3).</li>' +
      '<li>La efectividad baja con la tolerancia: 100% → 85% → 65% → 45%.</li>' +
      '<li>La tolerancia baja 1 nivel por cada día de juego sin usar ese suplemento.</li></ul>' +
      '<p><strong>Suplementos disponibles:</strong></p>' +
      '<ul><li>🔴 Proteína — más socios atraídos</li>' +
      '<li>⚡ Pre-workout — más ingresos por segundo</li>' +
      '<li>🟢 BCAA — recuperación más rápida del staff</li>' +
      '<li>🔵 Creatina — boost de reputación</li>' +
      '<li>🟡 Omega-3 — reduce costos operativos</li>' +
      '<li>🟠 Vitaminas — boost a XP ganado</li>' +
      '<li>🟣 L-Carnitina — boost a calidad de clases</li>' +
      '<li>⚪ Colágeno — boost a efectividad del marketing</li></ul>' +
      '<div class="wiki-tip-box">💡 Rotá entre suplementos en lugar de usar siempre el mismo. Así la tolerancia no sube y mantenés el 100% de efectividad.</div>',
      en:
      '<p>Supplements give temporary boosts. There are 8 types, each with a different effect. The trick is tolerance.</p>' +
      '<p><strong>Tolerance system:</strong></p>' +
      '<ul><li>Every time you buy the same supplement, its tolerance level rises (0→1→2→3).</li>' +
      '<li>Effectiveness drops with tolerance: 100% → 85% → 65% → 45%.</li>' +
      '<li>Tolerance drops 1 level per game day without using that supplement.</li></ul>' +
      '<p><strong>Available supplements:</strong></p>' +
      '<ul><li>🔴 Protein — more members attracted</li>' +
      '<li>⚡ Pre-workout — more income per second</li>' +
      '<li>🟢 BCAA — faster staff recovery</li>' +
      '<li>🔵 Creatine — reputation boost</li>' +
      '<li>🟡 Omega-3 — reduces operating costs</li>' +
      '<li>🟠 Vitamins — boost to XP earned</li>' +
      '<li>🟣 L-Carnitine — boost to class quality</li>' +
      '<li>⚪ Collagen — boost to marketing effectiveness</li></ul>' +
      '<div class="wiki-tip-box">💡 Rotate between supplements instead of always using the same one. That way tolerance doesn\'t rise and you keep 100% effectiveness.</div>' },
  },
  {
    id: 'marketing', icon: '📢', title: 'Marketing',
    content: { es:
      '<p>El marketing atrae socios y genera reputación. Hay dos tipos de campaña con lógicas muy distintas.</p>' +
      '<p><strong>Campañas siempre activas (toggle on/off):</strong></p>' +
      '<ul><li>Flyers, WhatsApp, Instagram Ads, Google Ads.</li>' +
      '<li>Las activás y generan socios + reputación de forma constante mientras pagás el costo diario.</li>' +
      '<li>Podés ver el ROI (socios por peso gastado) en tiempo real para cada campaña activa.</li></ul>' +
      '<p><strong>Campañas de impacto (cooldown):</strong></p>' +
      '<ul><li>YouTube, Radio, TV, Celebrity, Patrocinio, Gala.</li>' +
      '<li>Un boost grande y temporal de socios y reputación, luego entran en cooldown.</li>' +
      '<li>Ideal para momentos de expansión o cuando necesitás socios rápido.</li></ul>' +
      '<p><strong>Habilidades de Marketing mejoran:</strong></p>' +
      '<ul><li>Socios atraídos por campaña</li>' +
      '<li>Duración de campañas de impacto</li>' +
      '<li>Reducción de costos</li>' +
      '<li>Reducción de robo de socios por rivales</li></ul>',
      en:
      '<p>Marketing attracts members and generates reputation. There are two campaign types with very different logic.</p>' +
      '<p><strong>Always-on campaigns (toggle on/off):</strong></p>' +
      '<ul><li>Flyers, WhatsApp, Instagram Ads, Google Ads.</li>' +
      '<li>You turn them on and they generate members + reputation steadily while you pay the daily cost.</li>' +
      '<li>You can see the ROI (members per dollar spent) in real time for each active campaign.</li></ul>' +
      '<p><strong>Burst campaigns (cooldown):</strong></p>' +
      '<ul><li>YouTube, Radio, TV, Celebrity, Sponsorship, Gala.</li>' +
      '<li>A big, temporary boost of members and reputation, then they go on cooldown.</li>' +
      '<li>Ideal for moments of expansion or when you need members fast.</li></ul>' +
      '<p><strong>Marketing skills improve:</strong></p>' +
      '<ul><li>Members attracted per campaign</li>' +
      '<li>Duration of burst campaigns</li>' +
      '<li>Cost reduction</li>' +
      '<li>Reduced member theft by rivals</li></ul>' },
  },
  {
    id: 'expansion', icon: '🏗️', title: { es: 'Instalaciones', en: 'Facilities' },
    content: { es:
      '<p>Hay 6 zonas para expandir tu gym. Cada zona suma capacidad máxima de socios e ingresos adicionales.</p>' +
      '<p><strong>Zonas disponibles:</strong></p>' +
      '<ul><li>🏢 Primer Piso — $50K, nivel 5, 3 min</li>' +
      '<li>🏊 Piscina — $200K, nivel 8, 15 min</li>' +
      '<li>🧖 Spa/Wellness — $500K, nivel 10, 30 min</li>' +
      '<li>🏃 Pista de Atletismo — $1.5M, nivel 13, 1 hora</li>' +
      '<li>🎭 Sala de Eventos — $5M, nivel 16, 90 min</li>' +
      '<li>🏟️ Arena — $15M, nivel 20, 2 horas</li></ul>' +
      '<p><strong>Mecánicas importantes:</strong></p>' +
      '<ul><li>Cada zona activa suma $30/día de alquiler a tus costos operativos.</li>' +
      '<li>Comprar la propiedad (nivel 14, $250K) elimina el alquiler base y por zonas.</li>' +
      '<li>La construcción no se puede cancelar una vez iniciada.</li></ul>' +
      '<div class="wiki-tip-box">💡 Las habilidades de Infraestructura pueden reducir costos, acelerar construcción y permitir construir múltiples zonas simultáneamente.</div>',
      en:
      '<p>There are 6 zones to expand your gym. Each zone adds maximum member capacity and extra income.</p>' +
      '<p><strong>Available zones:</strong></p>' +
      '<ul><li>🏢 First Floor — $50K, level 5, 3 min</li>' +
      '<li>🏊 Pool — $200K, level 8, 15 min</li>' +
      '<li>🧖 Spa/Wellness — $500K, level 10, 30 min</li>' +
      '<li>🏃 Running Track — $1.5M, level 13, 1 hour</li>' +
      '<li>🎭 Event Room — $5M, level 16, 90 min</li>' +
      '<li>🏟️ Arena — $15M, level 20, 2 hours</li></ul>' +
      '<p><strong>Important mechanics:</strong></p>' +
      '<ul><li>Each active zone adds $30/day of rent to your operating costs.</li>' +
      '<li>Buying the property (level 14, $250K) eliminates base rent and zone rent.</li>' +
      '<li>Construction can\'t be canceled once started.</li></ul>' +
      '<div class="wiki-tip-box">💡 Infrastructure skills can reduce costs, speed up construction and let you build multiple zones simultaneously.</div>' },
  },
  {
    id: 'skills', icon: '🔬', title: { es: 'Árbol de Habilidades', en: 'Skill Tree' },
    content: { es:
      '<p>30 habilidades permanentes organizadas en 6 ramas. Son la inversión más duradera del juego porque persisten al hacer prestige.</p>' +
      '<p><strong>Las 6 ramas:</strong></p>' +
      '<ul><li>🔧 <strong>Equipamiento:</strong> costos, ingresos, capacidad, breakdown, velocidad de mejora.</li>' +
      '<li>📢 <strong>Marketing:</strong> socios por campaña, duración, reputación, costos, protección vs rivales.</li>' +
      '<li>👥 <strong>Staff:</strong> efectividad, reputación pasiva, sinergia, costos, resistencia a enfermedades.</li>' +
      '<li>💰 <strong>Socios:</strong> rep por socio, retención, recompensas VIP, ingresos por socio, atracción.</li>' +
      '<li>🏗️ <strong>Infraestructura:</strong> costos de zonas, velocidad de construcción, reparación, upgrades simultáneos.</li>' +
      '<li>🏆 <strong>Competencias:</strong> chance de ganar, cooldown, premios, reputación y XP por competencia.</li></ul>' +
      '<p><strong>Costos:</strong> desde $2.5K (primeras habilidades) hasta $15M (últimas de cada rama). Requerimiento de nivel 3 a 25.</p>' +
      '<div class="wiki-tip-box">💡 Invertí en el árbol antes de hacer prestige. Al resetear, las habilidades permanecen y hacen el nuevo ciclo mucho más rápido.</div>',
      en:
      '<p>30 permanent skills organized into 6 branches. They\'re the most lasting investment in the game because they persist through prestige.</p>' +
      '<p><strong>The 6 branches:</strong></p>' +
      '<ul><li>🔧 <strong>Equipment:</strong> costs, income, capacity, breakdown, upgrade speed.</li>' +
      '<li>📢 <strong>Marketing:</strong> members per campaign, duration, reputation, costs, protection vs rivals.</li>' +
      '<li>👥 <strong>Staff:</strong> effectiveness, passive reputation, synergy, costs, illness resistance.</li>' +
      '<li>💰 <strong>Members:</strong> rep per member, retention, VIP rewards, income per member, attraction.</li>' +
      '<li>🏗️ <strong>Infrastructure:</strong> zone costs, build speed, repair, simultaneous upgrades.</li>' +
      '<li>🏆 <strong>Competitions:</strong> win chance, cooldown, prizes, reputation and XP per competition.</li></ul>' +
      '<p><strong>Costs:</strong> from $2.5K (first skills) to $15M (last of each branch). Level requirement from 3 to 25.</p>' +
      '<div class="wiki-tip-box">💡 Invest in the tree before doing prestige. On reset, the skills remain and make the new cycle much faster.</div>' },
  },
  {
    id: 'champion', icon: '🏆', title: { es: 'Campeón', en: 'Champion' },
    content: { es:
      '<p>A nivel 8 podés reclutar un campeón y llevarlo a competencias por premios dobles.</p>' +
      '<p><strong>Los 6 stats:</strong></p>' +
      '<ul><li>💪 <strong>Fuerza:</strong> aumenta los premios de victoria.</li>' +
      '<li>🫀 <strong>Resistencia:</strong> reduce la fatiga al competir.</li>' +
      '<li>⚡ <strong>Velocidad:</strong> mejora la chance de ganar.</li>' +
      '<li>🎯 <strong>Técnica:</strong> multiplica premios y reputación ganada.</li>' +
      '<li>🔋 <strong>Stamina:</strong> acelera la recuperación de fatiga.</li>' +
      '<li>🧠 <strong>Mentalidad:</strong> boost extra en competencias difíciles.</li></ul>' +
      '<p><strong>Sistema de Fatiga:</strong></p>' +
      '<ul><li>Entrenar sube la fatiga +25. Competir la sube +35 (menos con Resistencia alta).</li>' +
      '<li>Con fatiga ≥ 75, el campeón está agotado y no puede hacer nada.</li>' +
      '<li><strong>No hay forma de pagar para recuperarse</strong> — hay que esperar. La Stamina acelera la recuperación.</li>' +
      '<li>Recuperación: 2 + (Stamina × 0.5) puntos de fatiga cada 30 segundos.</li></ul>' +
      '<div class="wiki-tip-box">💡 Priorizá Stamina si querés entrenar y competir más seguido. Con alta Stamina, la fatiga baja mucho más rápido.</div>',
      en:
      '<p>At level 8 you can recruit a champion and take them to competitions for double prizes.</p>' +
      '<p><strong>The 6 stats:</strong></p>' +
      '<ul><li>💪 <strong>Strength:</strong> increases victory prizes.</li>' +
      '<li>🫀 <strong>Endurance:</strong> reduces fatigue when competing.</li>' +
      '<li>⚡ <strong>Speed:</strong> improves the chance to win.</li>' +
      '<li>🎯 <strong>Technique:</strong> multiplies prizes and reputation earned.</li>' +
      '<li>🔋 <strong>Stamina:</strong> speeds up fatigue recovery.</li>' +
      '<li>🧠 <strong>Mindset:</strong> extra boost in tough competitions.</li></ul>' +
      '<p><strong>Fatigue system:</strong></p>' +
      '<ul><li>Training raises fatigue +25. Competing raises it +35 (less with high Endurance).</li>' +
      '<li>At fatigue ≥ 75, the champion is exhausted and can\'t do anything.</li>' +
      '<li><strong>There\'s no way to pay to recover</strong> — you have to wait. Stamina speeds up recovery.</li>' +
      '<li>Recovery: 2 + (Stamina × 0.5) fatigue points every 30 seconds.</li></ul>' +
      '<div class="wiki-tip-box">💡 Prioritize Stamina if you want to train and compete more often. With high Stamina, fatigue drops much faster.</div>' },
  },
  {
    id: 'grand_tournaments', icon: '🌟', title: { es: 'Grandes Torneos', en: 'Grand Tournaments' },
    content: { es:
      '<p>Los <strong>Grandes Torneos</strong> son golpes raros de altísima recompensa para tu campeón. A diferencia de las competencias normales, hay que <strong>prepararse antes</strong>, el riesgo es real (lesión) y el cooldown dura <strong>días</strong>.</p>' +
      '<p><strong>El circuito:</strong></p>' +
      '<ul><li>🌎 <strong>Copa Élite Sudamericana</strong> — cooldown 24 h. Campeón nivel 6, 1500 rep, Resistencia 12+.</li>' +
      '<li>🌍 <strong>Mundial de Leyendas</strong> — cooldown 3 días. Campeón nivel 12, 5000 rep, Resistencia 25+.</li></ul>' +
      '<p><strong>Preparación (estilo "tené todo listo antes"):</strong></p>' +
      '<ul><li>✈️ <strong>Pasajes y Visa</strong> — obligatorio para entrar.</li>' +
      '<li>🏕️ <strong>Concentración</strong> — pretemporada con timer real; el campeón queda ocupado mientras dura.</li>' +
      '<li>🥗 <strong>Plan Nutricional</strong> — suma preparación.</li>' +
      '<li>🩺 <strong>Kit Médico</strong> — suma preparación y <strong>reduce a la mitad</strong> la chance y gravedad de lesión.</li></ul>' +
      '<p>Cada ítem sube tu <strong>Preparación%</strong>. Más Preparación = más chance de ganar (+35% al 100%) y menos riesgo de lesión. Podés entrar a medias (apostando) o esperar y entrar al 100%.</p>' +
      '<p><strong>El intento:</strong> pagás la inscripción y arranca el cooldown (ganes o pierdas). La preparación se consume. Si ganás, premio enorme + reputación + título permanente. Si te lesionás, el campeón queda fuera de combate unas horas (no entrena ni compite) — solo el tiempo lo cura.</p>' +
      '<div class="wiki-tip-box">💡 La Resistencia alta y el Kit Médico hacen que casi nunca salgas malherido. Bien preparado, un Gran Torneo es plata casi segura; mal preparado, es una ruleta.</div>',
      en:
      '<p><strong>Grand Tournaments</strong> are rare, very high-reward events for your champion. Unlike normal competitions, you have to <strong>prepare beforehand</strong>, the risk is real (injury) and the cooldown lasts <strong>days</strong>.</p>' +
      '<p><strong>The circuit:</strong></p>' +
      '<ul><li>🌎 <strong>Elite Continental Cup</strong> — cooldown 24 h. Champion level 6, 1500 rep, Endurance 12+.</li>' +
      '<li>🌍 <strong>Legends World Cup</strong> — cooldown 3 days. Champion level 12, 5000 rep, Endurance 25+.</li></ul>' +
      '<p><strong>Preparation ("have everything ready beforehand" style):</strong></p>' +
      '<ul><li>✈️ <strong>Flights and Visa</strong> — required to enter.</li>' +
      '<li>🏕️ <strong>Training Camp</strong> — a camp with a real timer; the champion is tied up while it lasts.</li>' +
      '<li>🥗 <strong>Nutrition Plan</strong> — adds readiness.</li>' +
      '<li>🩺 <strong>Medical Kit</strong> — adds readiness and <strong>halves</strong> the chance and severity of injury.</li></ul>' +
      '<p>Each item raises your <strong>Readiness%</strong>. More Readiness = more chance to win (+35% at 100%) and less injury risk. You can enter half-prepared (gambling) or wait and enter at 100%.</p>' +
      '<p><strong>The attempt:</strong> you pay the entry fee and the cooldown starts (win or lose). The readiness is consumed. If you win, a huge prize + reputation + permanent title. If you get injured, the champion is out of action for a few hours (no training or competing) — only time heals it.</p>' +
      '<div class="wiki-tip-box">💡 High Endurance and the Medical Kit make it so you almost never come out hurt. Well prepared, a Grand Tournament is nearly guaranteed cash; poorly prepared, it\'s a gamble.</div>' },
  },
  {
    id: 'opportunities', icon: '💼', title: { es: 'Negocios Arriesgados', en: 'Risky Ventures' },
    content: { es:
      '<p>Los <strong>Negocios Arriesgados</strong> (pestaña Ciudad) son el mismo loop que los Grandes Torneos, pero a nivel <strong>gimnasio</strong>: no necesitás campeón. Prepará el terreno, arriesgá, y si sale mal tu gym se come un <strong>revés temporal</strong>.</p>' +
      '<p><strong>Las oportunidades:</strong></p>' +
      '<ul><li>🥊 <strong>Torneo Clandestino</strong> — nivel 10, cooldown 12 h. El más accesible.</li>' +
      '<li>💼 <strong>Patrocinio Millonario</strong> — nivel 16, cooldown 2 días. Da plata y socios.</li>' +
      '<li>🏗️ <strong>Inversión Inmobiliaria</strong> — nivel 22, cooldown 3 días. La jugada más grande.</li></ul>' +
      '<p><strong>Preparación:</strong> 📋 Papeleo y Permisos (obligatorio), 🔍 Due Diligence (timer, baja mucho el riesgo), 🤝 Contactos, 🛡️ Seguro (reduce a la mitad chance y gravedad del revés). Cada ítem sube tu <strong>Preparación%</strong> = más chance de éxito (+35% al 100%) y menos riesgo.</p>' +
      '<p>Tu <strong>fama acumulada</strong> (reputación de toda la vida) también mejora las chances: más standing en la ciudad, mejores negocios.</p>' +
      '<p><strong>El revés (si sale mal):</strong> mala prensa / redada / escándalo bajan tus <strong>ingresos un % por unas horas</strong> y frenan tu reputación. Solo el tiempo lo cura. Afecta únicamente a tu gym principal, no a las sucursales pasivas.</p>' +
      '<div class="wiki-tip-box">💡 El Seguro es clave: baja la chance del revés Y acorta su duración. Para la Inmobiliaria, andá full preparación: el golpe de una crisis financiera duele.</div>',
      en:
      '<p><strong>Risky Ventures</strong> (City tab) are the same loop as Grand Tournaments, but at the <strong>gym</strong> level: you don\'t need a champion. Lay the groundwork, take the risk, and if it goes wrong your gym takes a <strong>temporary setback</strong>.</p>' +
      '<p><strong>The opportunities:</strong></p>' +
      '<ul><li>🥊 <strong>Underground Tournament</strong> — level 10, cooldown 12 h. The most accessible.</li>' +
      '<li>💼 <strong>Million-Dollar Sponsorship</strong> — level 16, cooldown 2 days. Gives cash and members.</li>' +
      '<li>🏗️ <strong>Real Estate Investment</strong> — level 22, cooldown 3 days. The biggest play.</li></ul>' +
      '<p><strong>Preparation:</strong> 📋 Paperwork and Permits (required), 🔍 Due Diligence (timer, cuts the risk a lot), 🤝 Connections, 🛡️ Insurance (halves the setback\'s chance and severity). Each item raises your <strong>Readiness%</strong> = more chance of success (+35% at 100%) and less risk.</p>' +
      '<p>Your <strong>accumulated fame</strong> (lifetime reputation) also improves the odds: more standing in the city, better deals.</p>' +
      '<p><strong>The setback (if it goes wrong):</strong> bad press / a raid / a scandal lowers your <strong>income by a % for a few hours</strong> and slows your reputation. Only time heals it. It only affects your main gym, not the passive branches.</p>' +
      '<div class="wiki-tip-box">💡 Insurance is key: it lowers the setback\'s chance AND shortens its duration. For Real Estate, go full readiness: the hit from a financial crisis hurts.</div>' },
  },
  {
    id: 'rivals', icon: '🏪', title: { es: 'Rivales', en: 'Rivals' },
    content: { es:
      '<p>Hay 6 gimnasios rivales en la zona. Todos te roban socios pasivamente. Hay dos formas de frenarlos.</p>' +
      '<p><strong>Rivales (de más débil a más fuerte):</strong></p>' +
      '<ul><li>FitFácil — nivel 2 requerido</li>' +
      '<li>GymPlus — nivel 5</li>' +
      '<li>PowerHouse — nivel 8</li>' +
      '<li>EliteGym — nivel 12</li>' +
      '<li>Olimpo — nivel 16</li>' +
      '<li>MaxFit Corp — nivel 20</li></ul>' +
      '<p><strong>Opciones:</strong></p>' +
      '<ul><li>📣 <strong>Promo (temporal):</strong> invertís plata en una campaña que frena el robo por un tiempo. Es más barato pero hay que renovarlo.</li>' +
      '<li>🥊 <strong>Derrota (permanente):</strong> inversión grande, el rival queda eliminado para siempre y te da un bonus de ingresos.</li></ul>' +
      '<p><strong>Costos:</strong> escalan +20% por nivel de jugador sobre el requerimiento del rival.</p>' +
      '<div class="wiki-tip-box">💡 Empezá por los rivales más débiles para eliminarlos permanentemente. El ahorro de socios a largo plazo justifica la inversión.</div>',
      en:
      '<p>There are 6 rival gyms in the area. They all steal your members passively. There are two ways to stop them.</p>' +
      '<p><strong>Rivals (from weakest to strongest):</strong></p>' +
      '<ul><li>FitEasy — level 2 required</li>' +
      '<li>GymPlus — level 5</li>' +
      '<li>PowerHouse — level 8</li>' +
      '<li>EliteGym — level 12</li>' +
      '<li>Olympus — level 16</li>' +
      '<li>MaxFit Corp — level 20</li></ul>' +
      '<p><strong>Options:</strong></p>' +
      '<ul><li>📣 <strong>Promo (temporary):</strong> spend cash on a campaign that stops the stealing for a while. It\'s cheaper but you have to renew it.</li>' +
      '<li>🥊 <strong>Defeat (permanent):</strong> a big investment, the rival is eliminated for good and gives you an income bonus.</li></ul>' +
      '<p><strong>Costs:</strong> scale +20% per player level above the rival\'s requirement.</p>' +
      '<div class="wiki-tip-box">💡 Start with the weakest rivals to eliminate them permanently. The long-term member savings justify the investment.</div>' },
  },
  {
    id: 'vip', icon: '⭐', title: { es: 'Miembros VIP', en: 'VIP Members' },
    content: { es:
      '<p>Hay 16 tipos de socios VIP que aparecen aleatoriamente cada 4-7 minutos. Cada uno tiene requisitos específicos para ser aceptado.</p>' +
      '<p><strong>Cómo funcionan:</strong></p>' +
      '<ul><li>Cuando aparece un VIP, ves en tiempo real qué requisitos cumplís (✅) y cuáles no (❌).</li>' +
      '<li>Si cumplís todo, podés aceptarlo y activar su bonus especial.</li>' +
      '<li>Si no cumplís los requisitos, el VIP se va después de un tiempo.</li></ul>' +
      '<p><strong>Tipos de bonus VIP:</strong></p>' +
      '<ul><li>Algunos dan más ingresos permanentes mientras están activos.</li>' +
      '<li>Otros atraen más socios, generan reputación, reducen costos, etc.</li>' +
      '<li>Los VIPs de alto nivel tienen requisitos exigentes pero dan bonos muy poderosos.</li></ul>' +
      '<p><strong>Habilidades de Socios</strong> mejoran las recompensas de los VIPs y aumentan las chances de que aparezcan mejores tipos.</p>',
      en:
      '<p>There are 16 types of VIP members that appear randomly every 4-7 minutes. Each one has specific requirements to be accepted.</p>' +
      '<p><strong>How they work:</strong></p>' +
      '<ul><li>When a VIP appears, you see in real time which requirements you meet (✅) and which you don\'t (❌).</li>' +
      '<li>If you meet them all, you can accept them and activate their special bonus.</li>' +
      '<li>If you don\'t meet the requirements, the VIP leaves after a while.</li></ul>' +
      '<p><strong>Types of VIP bonus:</strong></p>' +
      '<ul><li>Some give more permanent income while they\'re active.</li>' +
      '<li>Others attract more members, generate reputation, reduce costs, etc.</li>' +
      '<li>High-level VIPs have demanding requirements but give very powerful bonuses.</li></ul>' +
      '<p><strong>Member skills</strong> improve VIP rewards and increase the chances of better types appearing.</p>' },
  },
  {
    id: 'missions', icon: '📋', title: { es: 'Misiones Diarias', en: 'Daily Missions' },
    content: { es:
      '<p>Cada día del juego (10 minutos reales = 1 día) recibís 3 misiones aleatorias para completar.</p>' +
      '<p><strong>Tipos de misiones:</strong></p>' +
      '<ul><li>Ganar una cantidad de plata</li>' +
      '<li>Conseguir una cantidad de socios</li>' +
      '<li>Completar una cantidad de clases</li>' +
      '<li>Ganar competencias</li>' +
      '<li>Hacer campañas de marketing</li>' +
      '<li>Aceptar miembros VIP</li>' +
      '<li>Usar suplementos</li>' +
      '<li>Entrenar al campeón</li></ul>' +
      '<p><strong>Recompensas:</strong></p>' +
      '<ul><li>Cada misión da XP y plata al completarse.</li>' +
      '<li>Completar las 3 del día da un bonus adicional.</li></ul>' +
      '<div class="wiki-tip-box">💡 Revisá las misiones al inicio del día del juego para planificar tus acciones. Algunas misiones se completan solas con el gameplay normal.</div>',
      en:
      '<p>Each game day (10 real minutes = 1 day) you get 3 random missions to complete.</p>' +
      '<p><strong>Mission types:</strong></p>' +
      '<ul><li>Earn an amount of cash</li>' +
      '<li>Get an amount of members</li>' +
      '<li>Complete an amount of classes</li>' +
      '<li>Win competitions</li>' +
      '<li>Run marketing campaigns</li>' +
      '<li>Accept VIP members</li>' +
      '<li>Use supplements</li>' +
      '<li>Train the champion</li></ul>' +
      '<p><strong>Rewards:</strong></p>' +
      '<ul><li>Each mission gives XP and cash on completion.</li>' +
      '<li>Completing all 3 of the day gives an extra bonus.</li></ul>' +
      '<div class="wiki-tip-box">💡 Check the missions at the start of the game day to plan your actions. Some missions complete on their own through normal gameplay.</div>' },
  },
  {
    id: 'achievements', icon: '🎖️', title: { es: 'Logros', en: 'Achievements' },
    content: { es:
      '<p>Hay 61 logros que el juego verifica automáticamente. Al cumplir las condiciones, el logro se desbloquea y recibís XP.</p>' +
      '<p><strong>Categorías de logros:</strong></p>' +
      '<ul><li>💰 Economía — metas de dinero ganado y acumulado</li>' +
      '<li>👥 Socios — metas de socios activos y récords</li>' +
      '<li>🏋️ Equipamiento — compras, mejoras, reparaciones</li>' +
      '<li>👔 Staff — contrataciones y entrenamiento</li>' +
      '<li>🧘 Clases — clases completadas</li>' +
      '<li>📢 Marketing — campañas lanzadas</li>' +
      '<li>🏆 Competencias — victorias del campeón</li>' +
      '<li>🌟 Prestige — cantidad de veces que hiciste prestige</li>' +
      '<li>🎯 Variados — logros especiales de cada sistema</li></ul>' +
      '<p>Los logros son la <strong>principal fuente de XP</strong> del juego. Revisalos para planificar tu siguiente objetivo.</p>',
      en:
      '<p>There are 61 achievements the game checks automatically. When you meet the conditions, the achievement unlocks and you receive XP.</p>' +
      '<p><strong>Achievement categories:</strong></p>' +
      '<ul><li>💰 Economy — goals for money earned and accumulated</li>' +
      '<li>👥 Members — goals for active members and records</li>' +
      '<li>🏋️ Equipment — purchases, upgrades, repairs</li>' +
      '<li>👔 Staff — hires and training</li>' +
      '<li>🧘 Classes — classes completed</li>' +
      '<li>📢 Marketing — campaigns launched</li>' +
      '<li>🏆 Competitions — champion victories</li>' +
      '<li>🌟 Prestige — number of times you\'ve done prestige</li>' +
      '<li>🎯 Misc — special achievements from each system</li></ul>' +
      '<p>Achievements are the <strong>main source of XP</strong> in the game. Check them to plan your next objective.</p>' },
  },
  {
    id: 'events', icon: '⚡', title: { es: 'Eventos Aleatorios', en: 'Random Events' },
    content: { es:
      '<p>Cada 5-10 minutos aparece un evento aleatorio que requiere tu decisión. Son situaciones que afectan al gym.</p>' +
      '<p><strong>Hay 28 eventos distintos,</strong> que incluyen:</p>' +
      '<ul><li>Problemas con el equipamiento</li>' +
      '<li>Oportunidades de crecimiento</li>' +
      '<li>Situaciones con socios o vecinos</li>' +
      '<li>Inspecciones y auditorías</li>' +
      '<li>Ofertas especiales</li></ul>' +
      '<p><strong>Cada evento tiene 2-3 opciones</strong> con distintos costos y resultados. Los costos escalan con tu nivel e ingresos actuales.</p>' +
      '<p><strong>Fórmula de escalado:</strong> <em>max(escala_por_nivel, ingresos_por_segundo × 0.5)</em>. Si ganás mucho, los eventos cuestan más pero también los podés pagar más fácil.</p>' +
      '<div class="wiki-tip-box">💡 Los eventos no se pueden ignorar — el overlay bloquea el juego hasta que tomes una decisión. Leé las opciones con calma antes de elegir.</div>',
      en:
      '<p>Every 5-10 minutes a random event appears that requires your decision. They\'re situations that affect the gym.</p>' +
      '<p><strong>There are 28 different events,</strong> which include:</p>' +
      '<ul><li>Equipment problems</li>' +
      '<li>Growth opportunities</li>' +
      '<li>Situations with members or neighbors</li>' +
      '<li>Inspections and audits</li>' +
      '<li>Special offers</li></ul>' +
      '<p><strong>Each event has 2-3 options</strong> with different costs and outcomes. The costs scale with your current level and income.</p>' +
      '<p><strong>Scaling formula:</strong> <em>max(level_scale, income_per_second × 0.5)</em>. If you earn a lot, events cost more but you can also pay for them more easily.</p>' +
      '<div class="wiki-tip-box">💡 Events can\'t be ignored — the overlay blocks the game until you make a decision. Read the options carefully before choosing.</div>' },
  },
  {
    id: 'prestige', icon: '🏙️', title: { es: 'Ciudad / Franquicia', en: 'City / Franchise' },
    content: { es:
      '<p>La franquicia te deja expandir tu imperio abriendo sucursales en otros barrios de Buenos Aires. Gestionás UN solo gimnasio; las sucursales son ingreso 100% pasivo.</p>' +
      '<p><strong>🏙️ Cómo funciona:</strong></p>' +
      '<ul><li>Tu <strong>gimnasio principal</strong> es el que manejás en todas las demás pestañas (equipos, staff, clases, etc.).</li>' +
      '<li>Desde "Ciudad" abrís <strong>sucursales</strong> pagando el costo del barrio. No se gestionan: generan plata sola.</li>' +
      '<li>Barrios más caros y de mayor nivel rinden más ingreso pasivo.</li></ul>' +
      '<p><strong>💵 Ingreso pasivo:</strong></p>' +
      '<ul><li>Cada sucursal vuelca su ingreso directo en tu billetera, online y offline.</li>' +
      '<li>No tienen roturas, enfermedades ni costos — son ganancia limpia.</li>' +
      '<li>Tocá <strong>Ampliar</strong> en una sucursal para invertir y subir su ingreso (+25% por nivel).</li></ul>' +
      '<p><strong>⭐ Estrellas de franquicia:</strong></p>' +
      '<ul><li>Se calculan por la plata total ganada en TODO el imperio (incluye el pasivo).</li>' +
      '<li>Cada estrella da +25% de multiplicador de ingresos permanente — afecta a todos tus gyms.</li>' +
      '<li>Las estrellas nunca bajan — solo crecen.</li></ul>' +
      '<div class="wiki-tip-box">No conviene apurarse: una sucursal cara rinde mucho, pero primero hacé crecer tu gym principal, que es el que multiplica todo con las estrellas.</div>',
      en:
      '<p>The franchise lets you expand your empire by opening branches in other LA neighborhoods. You manage ONE gym; the branches are 100% passive income.</p>' +
      '<p><strong>🏙️ How it works:</strong></p>' +
      '<ul><li>Your <strong>main gym</strong> is the one you run in all the other tabs (equipment, staff, classes, etc.).</li>' +
      '<li>From "City" you open <strong>branches</strong> by paying the neighborhood\'s cost. They\'re not managed: they generate cash on their own.</li>' +
      '<li>Pricier, higher-level neighborhoods yield more passive income.</li></ul>' +
      '<p><strong>💵 Passive income:</strong></p>' +
      '<ul><li>Each branch pours its income straight into your wallet, online and offline.</li>' +
      '<li>They have no breakdowns, illnesses or costs — they\'re clean profit.</li>' +
      '<li>Tap <strong>Expand</strong> on a branch to invest and raise its income (+25% per level).</li></ul>' +
      '<p><strong>⭐ Franchise stars:</strong></p>' +
      '<ul><li>They\'re calculated from the total cash earned across your WHOLE empire (includes passive).</li>' +
      '<li>Each star gives a +25% permanent income multiplier — it affects all your gyms.</li>' +
      '<li>Stars never drop — they only grow.</li></ul>' +
      '<div class="wiki-tip-box">No need to rush: a pricey branch yields a lot, but first grow your main gym, which is the one that multiplies everything with the stars.</div>' },
  },
  {
    id: 'economy', icon: '💰', title: { es: 'Economía & Balance', en: 'Economy & Balance' },
    content: { es:
      '<p>Entender la economía te ayuda a tomar mejores decisiones de inversión.</p>' +
      '<p><strong>Curva de XP:</strong> <em>100 × 1.40^(nivel-1)</em>. La XP de clases y competencias escala con tu nivel, así que la progresión se mantiene fluida.</p>' +
      '<p><strong>Costos operativos diarios (1 día = 10 minutos reales = 600 ticks):</strong></p>' +
      '<ul><li>Alquiler base: $60/día (hasta nivel 14 o compra de propiedad)</li>' +
      '<li>Por zona activa: $30/zona/día</li>' +
      '<li>Servicios: $2 × suma de niveles de equipo / día</li>' +
      '<li>Salarios totales: ~$323/día con todo el staff contratado</li></ul>' +
      '<p><strong>Escalado de precios:</strong></p>' +
      '<ul><li>Clases: +15% por nivel del jugador sobre el requerido</li>' +
      '<li>Suplementos: +15% por nivel sobre el requerido</li>' +
      '<li>Rivales: +20% por nivel sobre el requerido</li>' +
      '<li>Eventos: <em>max(escala_nivel, ingresos/s × 0.5)</em></li></ul>' +
      '<p><strong>Mecánicas de tiempo:</strong></p>' +
      '<ul><li>1 tick = 1 segundo real</li>' +
      '<li>1 día de juego = 600 ticks = 10 minutos reales</li>' +
      '<li>Progreso offline: hasta 8 horas (ingresos, gastos, construcciones, campañas, reputación, entrenamiento)</li></ul>',
      en:
      '<p>Understanding the economy helps you make better investment decisions.</p>' +
      '<p><strong>XP curve:</strong> <em>100 × 1.40^(level-1)</em>. Class and competition XP scales with your level, so progression stays smooth.</p>' +
      '<p><strong>Daily operating costs (1 day = 10 real minutes = 600 ticks):</strong></p>' +
      '<ul><li>Base rent: $60/day (until level 14 or property purchase)</li>' +
      '<li>Per active zone: $30/zone/day</li>' +
      '<li>Utilities: $2 × sum of equipment levels / day</li>' +
      '<li>Total salaries: ~$323/day with all staff hired</li></ul>' +
      '<p><strong>Price scaling:</strong></p>' +
      '<ul><li>Classes: +15% per player level above the required one</li>' +
      '<li>Supplements: +15% per level above the required one</li>' +
      '<li>Rivals: +20% per level above the required one</li>' +
      '<li>Events: <em>max(level_scale, income/s × 0.5)</em></li></ul>' +
      '<p><strong>Time mechanics:</strong></p>' +
      '<ul><li>1 tick = 1 real second</li>' +
      '<li>1 game day = 600 ticks = 10 real minutes</li>' +
      '<li>Offline progress: up to 8 hours (income, expenses, construction, campaigns, reputation, training)</li></ul>' },
  },
];
