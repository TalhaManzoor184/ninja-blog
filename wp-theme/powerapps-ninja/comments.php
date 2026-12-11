<?php
/**
 * Comments.
 *
 * @package powerapps-ninja
 */
if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="comments-area">
	<?php if ( have_comments() ) : ?>
		<h2><?php printf( esc_html( _n( '%d comment', '%d comments', get_comments_number(), 'powerapps-ninja' ) ), (int) get_comments_number() ); ?></h2>
		<ol class="comment-list"><?php wp_list_comments( array( 'style' => 'ol', 'avatar_size' => 40, 'short_ping' => true ) ); ?></ol>
		<?php the_comments_pagination(); ?>
	<?php endif; ?>
	<?php comment_form(); ?>
</section>
