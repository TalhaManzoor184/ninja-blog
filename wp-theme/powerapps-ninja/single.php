<?php
/**
 * Single post: readable article, table of contents, author box, related guides.
 *
 * @package powerapps-ninja
 */
get_header();
?>
<main id="main" class="site-main">
	<div class="wrap">
	<?php
	while ( have_posts() ) :
		the_post();
		// Render first so the table of contents knows the headings.
		$pn_content = apply_filters( 'the_content', get_the_content() );
		$pn_content = str_replace( ']]>', ']]&gt;', $pn_content );
		$pn_cat     = pn_primary_category();
		?>
		<div class="post-layout">
			<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
				<?php pn_breadcrumbs(); ?>
				<header class="entry-header">
					<?php if ( $pn_cat ) : ?>
						<a class="chip" href="<?php echo esc_url( get_category_link( $pn_cat ) ); ?>"><?php echo esc_html( $pn_cat->name ); ?></a>
					<?php endif; ?>
					<h1><?php the_title(); ?></h1>
					<div class="byline">
						<?php echo get_avatar( get_the_author_meta( 'ID' ), 32, '', '' ); ?>
						<span><?php esc_html_e( 'By', 'powerapps-ninja' ); ?> <a href="<?php echo esc_url( get_author_posts_url( get_the_author_meta( 'ID' ) ) ); ?>"><?php the_author(); ?></a></span>
						<span><?php echo pn_post_date(); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?></span>
						<span><?php echo esc_html( sprintf( _n( '%d min read', '%d min read', pn_reading_minutes(), 'powerapps-ninja' ), pn_reading_minutes() ) ); ?></span>
					</div>
				</header>
				<?php if ( has_post_thumbnail() ) : ?>
					<figure class="featured"><?php the_post_thumbnail( 'large', array( 'fetchpriority' => 'high' ) ); ?></figure>
				<?php endif; ?>
				<?php
				$pn_toc      = pn_toc_html();
				$pn_toc_side = pn_toc_html( true );
				?>
				<?php if ( $pn_toc ) : ?><div class="toc-mobile"><?php echo $pn_toc; // phpcs:ignore -- escaped in pn_toc_html. ?></div><?php endif; ?>
				<div class="entry-content">
					<?php
					echo $pn_content; // phpcs:ignore WordPress.Security.EscapeOutput -- post content.
					wp_link_pages();
					?>
				</div>
				<?php the_tags( '<div class="tags">', '', '</div>' ); ?>
				<?php pn_author_box(); ?>
				<?php
				the_post_navigation(
					array(
						'prev_text' => '<span class="sub">' . esc_html__( 'Previous guide', 'powerapps-ninja' ) . '</span>%title',
						'next_text' => '<span class="sub">' . esc_html__( 'Next guide', 'powerapps-ninja' ) . '</span>%title',
					)
				);
				?>
				<?php pn_related_posts(); ?>
				<?php
				if ( comments_open() || get_comments_number() ) {
					comments_template();
				}
				?>
			</article>
			<aside class="sidebar" aria-label="<?php esc_attr_e( 'Sidebar', 'powerapps-ninja' ); ?>">
				<div class="side-box">
					<h2><?php esc_html_e( 'Free tools', 'powerapps-ninja' ); ?></h2>
					<ul>
						<?php foreach ( pn_popular_tools() as $slug => $name ) : ?>
							<li><a href="<?php echo esc_url( pn_tool_url( $slug . '/' ) ); ?>"><?php echo esc_html( $name ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
				<div class="sidebar-inner">
					<?php if ( $pn_toc_side ) { echo '<div class="side-toc">' . $pn_toc_side . '</div>'; } // phpcs:ignore ?>
					<?php echo pn_ad( 'sidebar' ); // phpcs:ignore WordPress.Security.EscapeOutput -- built in pn_ad(). ?>
				</div>
			</aside>
		</div>
	<?php endwhile; ?>
	</div>
</main>
<?php
get_footer();
