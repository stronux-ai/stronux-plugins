// The 71 tools of the Stronux MCP in stronux_repo main (apps/academy/src/backend/mcp-connection/test/contract-snapshot.json).
// Update by hand when the MCP changes: that is the signal to review the skills and the ChatGPT test cases.
export const TOOLS = new Set([
  'whoami', 'list_offers', 'get_community_structure', 'get_course_structure', 'create_community', 'create_course',
  'update_community', 'update_course', 'add_course', 'add_section', 'edit_course', 'update_section', 'reorder_courses',
  'reorder_sections', 'add_lesson', 'update_lesson_text', 'set_lesson_video_link', 'reorder_lessons', 'create_lesson_video_upload',
  'get_lesson_video_status', 'prepare_material_upload', 'attach_material', 'prepare_image_upload', 'set_community_cover',
  'set_course_cover', 'set_course_image', 'set_section_cover', 'set_price', 'create_guide', 'prepare_guide_upload',
  'create_service', 'set_service_booking', 'create_bundle', 'update_bundle_communities', 'update_bundle_courses', 'update_offer',
  'set_offer_cover', 'publish_offer', 'show_lessons', 'create_space_link', 'get_academy_stats', 'list_member_changes',
  'list_member_joins', 'list_top_members', 'list_members_at_risk', 'send_nudge', 'get_cover', 'set_cover_framing',
  'edit_cover_media', 'preview_member_invites', 'invite_members', 'describe_staff_roles', 'invite_staff', 'list_feed_activity',
  'list_community_activity', 'mark_feed_seen', 'mark_community_seen', 'get_feed_post', 'get_community_post', 'create_feed_post',
  'create_community_post', 'reply_in_feed', 'reply_in_community', 'get_audience_stats', 'draft_audience_email', 'send_audience_email',
  'add_questions', 'open_file_uploader', 'upload_file', 'set_offer_section', 'set_featured_offer',
]);

// Old names that still answer as "Deprecated alias of <new>" (mcp-tool-aliases.js, comunidades fase 05). Skills use the new ones.
export const DEPRECATED_ALIASES = new Set([
  'get_course_structure', 'create_course', 'update_course', 'add_section', 'update_section', 'reorder_sections',
  'set_course_cover', 'set_section_cover', 'update_bundle_courses',
  'list_community_activity', 'mark_community_seen', 'get_community_post', 'create_community_post', 'reply_in_community',
]);

// Only the Stronux upload card calls this one; Claude never does.
export const CARD_ONLY = new Set(['upload_file']);

// Tools that hand out a signed upload URL for a raw PUT. The plugin never uses them: the Claude directory scan refuses a curl
// upload to a URL the command does not spell out (1.6.0-1.7.0 were refused for it). Files go up with the card (open_file_uploader).
export const SIGNED_URL_UPLOADS = new Set([
  'create_lesson_video_upload', 'get_lesson_video_status', 'prepare_material_upload', 'attach_material', 'prepare_image_upload', 'prepare_guide_upload',
]);
