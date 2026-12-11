<?php
/**
 * Blog index, archives and search results: a grid of guides.
 *
 * @package powerapps-ninja
 */
get_header();
?>
<main id="main" class="site-main">
	<div class="wrap">
		<?php pn_breadcrumbs(); ?>
		<header class="page-head<?php echo ( is_home() || is_search() ) ? ' hero-band' : ''; ?>">
			<?php if ( is_search() ) : ?>
				<h1><?php printf( esc_html__( 'Search results for “%s”', 'powerapps-ninja' ), esc_html( get_search_query() ) ); ?></h1>
				<?php get_search_form(); ?>
			<?php elseif ( is_archive() ) : ?>
				<h1><?php echo wp_kses_post( get_the_archive_title() ); ?></h1>
				<?php the_archive_description( '<p>', '</p>' ); ?>
			<?php else : ?>
				<h1><?php esc_html_e( 'Power Platform & Dynamics 365 guides', 'powerapps-ninja' ); ?></h1>
				<p><?php esc_html_e( 'Step-by-step tutorials for Power Apps, Power Automate, Power Pages, Dataverse and Dynamics 365, from real projects.', 'powerapps-ninja' ); ?></p>
				<?php get_search_form(); ?>
			<?php endif; ?>
		</header>
		<?php if ( have_posts() ) : ?>
			<div class="grid">
				<?php
				while ( have_posts() ) :
					the_post();
					pn_card( 'h2' );
				endwhile;
				?>
			</div>
			<?php the_posts_pagination( array( 'mid_size' => 1 ) ); ?>
		<?php else : ?>
			<p><?php esc_html_e( 'No guides found. Try another search.', 'powerapps-ninja' ); ?></p>
			<?php get_search_form(); ?>
		<?php endif; ?>
	</div>
</main>
<?php
get_footer();
