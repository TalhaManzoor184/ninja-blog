<?php
/**
 * Header: same layout as the PowerApps Ninja tools site.
 *
 * @package powerapps-ninja
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="<?php echo esc_url( pn_tool_url( 'favicon.svg' ) ); ?>" type="image/svg+xml">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php esc_html_e( 'Skip to content', 'powerapps-ninja' ); ?></a>
<header class="site-header">
	<div class="wrap nav">
		<a class="brand" href="<?php echo esc_url( pn_tool_url() ); ?>">
			<?php
			if ( has_custom_logo() ) {
				echo wp_get_attachment_image( get_theme_mod( 'custom_logo' ), array( 28, 28 ), false, array( 'alt' => '' ) );
			} else {
				echo pn_logo_svg(); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG.
			}
			?>
			<span>PowerApps Ninja</span>
		</a>
		<details class="nav-toggle">
			<summary class="icon-btn" aria-label="<?php esc_attr_e( 'Menu', 'powerapps-ninja' ); ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></summary>
		</details>
		<nav class="nav-main" aria-label="<?php esc_attr_e( 'Main', 'powerapps-ninja' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'menu',
					'depth'          => 1,
					'fallback_cb'    => 'pn_primary_fallback',
				)
			);
			?>
			<div class="mobile-search"><?php get_search_form(); ?></div>
		</nav>
		<div class="nav-end">
			<a class="icon-btn search-btn" href="<?php echo esc_url( home_url( '/?s=' ) ); ?>" aria-label="<?php esc_attr_e( 'Search the blog', 'powerapps-ninja' ); ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></a>
			<a class="pill" href="<?php echo esc_url( pn_tool_url( 'blog/' ) ); ?>"><?php esc_html_e( 'Blog', 'powerapps-ninja' ); ?></a>
		</div>
	</div>
</header>
