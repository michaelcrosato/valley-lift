#!/bin/sh
set -e
cd "$(dirname "$0")"
mkdir -p build
ORDER="i_i18n p1_gl u_util v_build d_data p2_shaders p3_res m_mesh w_world c_campaign t_trade p6_particles g_heli g_vehicle g_combat g_mission g_events x_life y_rooms v_leaders z_world q_prison o_rival k_goals n_name p_towns s_salv j_diplo b_banner g_audio u_menu l_legacy e_teams f_rumor a_paint fa_fare fb_pirate fc_camp fd_sos fe_calling ff_arc fg_race fh_haggle fi_bounty fj_paper fk_loan fl_home fm_auction fn_recon fo_protect fp_visit fq_hostage fr_mole fs_folk ft_lend fv_funeral fw_tally fx_insure fy_retain fz_mentor fza_wed fzb_poi fzc_fire fzd_season fze_vote fzf_defect fzg_feud fzh_wear fzi_sling fzj_steal fzk_fatigue fzl_farp fzm_mine fzn_school fzo_muster fzp_works fzq_larder fzr_medevac fzs_customs fzt_tour fzu_dream fzv_chart fzw_sky fzx_mail fzy_aval fzz_wild fzzb_night fzzc_dark fzzd_lights fzze_wind fzzf_heat fzzg_radio fzzh_noise fzzi_charter fzzj_fest fzzk_hoist fzzl_search fzzm_flood fzzn_spray fzzo_line fzzp_dust fzzq_birds fzzr_met fzzs_fuelq fzzt_throw fzzu_floats fzzv_herd fzzw_jump fzzx_rail fzzy_rate fzzz_seed fzzzb_logs fzzzc_wolves fzzzd_trade fzzze_film fzzzf_poach fzzzg_dig fzzzh_balloon fzzzi_mast fzzzj_frost fzzzk_tag fzzzl_vfog fzzzm_lease fzzzn_ski fzzzo_meteor fzzzp_ice fzzzq_ndrop g_input r_render h_hud g_main"
{ for f in $ORDER; do cat $f.js; echo; done; } > build/game.js
node build_lines.mjs
