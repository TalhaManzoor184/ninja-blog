<?php
/**
 * Pages.
 *
 * @package powerapps-ninja
 */
get_header();
?>
<main id="main" class="site-main">
	<div class="wrap page-content">
		<?php
		while ( have_posts() ) :
			the_post();
			pn_breadcrumbs();
			?>
			<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
				<header class="page-head"><h1><?php the_title(); ?></h1></header>
				<?php if ( has_post_thumbnail() ) : ?><figure class="featured"><?php the_post_thumbnail( 'large' ); ?></figure><?php endif; ?>
				<div class="entry-content"><?php the_content(); wp_link_pages(); ?></div>
			</article>
			<?php
			if ( comments_open() || get_comments_number() ) {
				comments_template();
			}
		endwhile;
		?>
	</div>
</main>
<?php
get_footer();
