<?php
/**
 * Not found.
 *
 * @package powerapps-ninja
 */
get_header();
?>
<main id="main" class="site-main">
	<div class="wrap page-content">
		<header class="page-head hero-band">
			<h1><?php esc_html_e( 'This page could not be found', 'powerapps-ninja' ); ?></h1>
			<p><?php esc_html_e( 'The link may be old or the page has moved. Search the guides or pick a free tool.', 'powerapps-ninja' ); ?></p>
			<?php get_search_form(); ?>
		</header>
		<h2><?php esc_html_e( 'Latest guides', 'powerapps-ninja' ); ?></h2>
		<div class="grid">
			<?php
			$pn_latest = new WP_Query( array( 'posts_per_page' => 6, 'ignore_sticky_posts' => true, 'no_found_rows' => true ) );
			while ( $pn_latest->have_posts() ) :
				$pn_latest->the_post();
				pn_card( 'h3' );
			endwhile;
			wp_reset_postdata();
			?>
		</div>
	</div>
</main>
<?php
get_footer();
